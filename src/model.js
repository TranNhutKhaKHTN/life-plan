// Mô hình tài chính: đơn vị = triệu VND, mốc tháng 0 = 12/2026
export const START_YEAR = 2026
export const START_MONTH = 12
export const OFFBOARD_IDX = 2 // 02/2027 là tháng đầu tiên không còn ở công ty cũ

export const DEFAULTS = {
  savings: 0,
  netSalary: 34,
  grossSalary: 38,
  spouseIncome: 0,
  spouseFromIdx: 0, // tháng bắt đầu có thu nhập của vợ
  severanceMonths: 3,
  severanceBasis: 'net',
  severanceIdx: 1, // nhận đền bù trong 01/2027
  living: 10,
  otherMonthly: 0,
  tuition: 30,
  tuitionMonths: '2,8',
  searchMonths: 2,
  newSalary: 34,
  planBIncome: 15,
  startupBurn: 5,
  startupMonths: 6,
  bhtn: false,
  bhtnAmount: 12,
  bhtnMonths: 3,
  horizon: 18,
}

export const SCENARIOS = [
  { id: 'A', name: 'Có offer trước offboard', short: 'Offer sớm', color: 'var(--s-a)',
    desc: 'Tìm được việc trong 2 tháng free, vào làm ngay 02/2027. Đền bù thành tiền tiết kiệm.' },
  { id: 'B', name: 'Có việc trong 2 tháng sau offboard', short: 'Có việc muộn', color: 'var(--s-b)',
    desc: 'Tìm việc toàn thời gian 02–03/2027, sống bằng đền bù, đi làm lại từ 04/2027.' },
  { id: 'C', name: 'Không có việc FE, làm việc khác', short: 'Plan B', color: 'var(--s-c)',
    desc: 'Hết hạn tìm việc, chuyển sang công việc khác (freelance, contract, dạy học…) với thu nhập thấp hơn.' },
  { id: 'D', name: 'Khởi nghiệp toàn thời gian', short: 'Startup', color: 'var(--s-d)',
    desc: 'Dùng đền bù làm runway cho ý tưởng startup, hết thời hạn mà chưa có doanh thu thì quay lại đi làm.' },
  { id: 'E', name: 'Xấu nhất: không có thu nhập', short: 'Xấu nhất', color: 'var(--s-e)',
    desc: 'Stress test: từ 02/2027 bạn không có đồng thu nhập nào (vẫn tính thu nhập của vợ nếu có). Cho biết tiền đủ sống đến khi nào.' },
]

export function monthList(n) {
  const out = []
  for (let i = 0; i < n; i++) {
    const t = START_MONTH - 1 + i
    const y = START_YEAR + Math.floor(t / 12)
    const m = (t % 12) + 1
    out.push({ i, y, m, label: `${String(m).padStart(2, '0')}/${String(y).slice(2)}` })
  }
  return out
}

export const severance = (p) =>
  p.severanceMonths * (p.severanceBasis === 'gross' ? p.grossSalary : p.netSalary)

export const tuitionMonthNums = (p) =>
  String(p.tuitionMonths).split(/[,\s]+/).map(Number).filter((m) => m >= 1 && m <= 12)

export function segmentsFor(id, p) {
  const off = OFFBOARD_IDX
  const deadline = off + p.searchMonths
  const cur = { from: 0, to: off - 1, kind: 'current', label: 'Công ty cũ · free', income: p.netSalary }
  const job = (from) => ({ from, to: Infinity, kind: 'job', label: 'Việc FE mới', income: p.newSalary })
  const search = (from, to) => ({ from, to, kind: 'search', label: 'Tìm việc', income: 0 })
  switch (id) {
    case 'A': return [cur, job(off)]
    case 'B': return [cur, search(off, deadline - 1), job(deadline)]
    case 'C': return [cur, search(off, deadline - 1),
      { from: deadline, to: Infinity, kind: 'planb', label: 'Việc khác', income: p.planBIncome }]
    case 'D': {
      const end = off + p.startupMonths - 1
      return [cur, { from: off, to: end, kind: 'startup', label: 'Startup', income: 0 },
        search(end + 1, end + 1), job(end + 2)]
    }
    default: return [cur, { from: off, to: Infinity, kind: 'none', label: 'Không thu nhập', income: 0 }]
  }
}

export function simulate(id, p, n = p.horizon) {
  const segs = segmentsFor(id, p)
  const tMonths = tuitionMonthNums(p)
  let balance = p.savings
  return monthList(n).map((mo) => {
    const seg = segs.find((s) => mo.i >= s.from && mo.i <= s.to)
    const inc = []
    const exp = []
    if (seg.income > 0) inc.push({ label: seg.kind === 'current' ? 'Thu nhập hiện tại' : seg.label, amount: seg.income })
    if (p.spouseIncome > 0 && mo.i >= p.spouseFromIdx) inc.push({ label: 'Thu nhập của vợ', amount: p.spouseIncome })
    if (mo.i === p.severanceIdx) inc.push({ label: `Đền bù ${p.severanceMonths} tháng`, amount: severance(p), big: true })
    const bhtnStart = OFFBOARD_IDX + 1
    if (p.bhtn && id !== 'A' && mo.i >= bhtnStart && mo.i < bhtnStart + p.bhtnMonths &&
        ['search', 'startup', 'none'].includes(seg.kind)) {
      inc.push({ label: 'Trợ cấp thất nghiệp', amount: p.bhtnAmount })
    }
    exp.push({ label: 'Ăn uống, trọ (2 người)', amount: p.living })
    if (p.otherMonthly > 0) exp.push({ label: 'Chi phí khác', amount: p.otherMonthly })
    if (tMonths.includes(mo.m)) exp.push({ label: 'Học phí', amount: p.tuition, big: true })
    if (seg.kind === 'startup') exp.push({ label: 'Chi phí startup', amount: p.startupBurn })
    const income = inc.reduce((a, b) => a + b.amount, 0)
    const expense = exp.reduce((a, b) => a + b.amount, 0)
    balance += income - expense
    return { ...mo, seg, inc, exp, income, expense, net: income - expense, balance }
  })
}

export function summarize(rows) {
  let min = rows[0]
  for (const r of rows) if (r.balance < min.balance) min = r
  const firstNeg = rows.find((r) => r.balance < 0)
  return { end: rows[rows.length - 1].balance, min, firstNeg }
}

// Không có thu nhập từ 02/2027 thì sống được bao nhiêu tháng
export function runway(p) {
  const rows = simulate('E', { ...p, bhtn: p.bhtn }, 240)
  const neg = rows.find((r) => r.balance < 0)
  if (!neg) return { months: Infinity, lastOk: null }
  const lastOk = rows[neg.i - 1]
  return { months: neg.i - OFFBOARD_IDX, lastOk, rows }
}

export const avgMonthlyCost = (p) =>
  p.living + p.otherMonthly + (p.tuition * tuitionMonthNums(p).length) / 12

// Thu nhập bạn cần tự kiếm mỗi tháng để không âm quỹ, sau khi trừ phần vợ đóng góp
export const minOwnIncome = (p) => Math.max(0, avgMonthlyCost(p) - p.spouseIncome)

export const fmt = (v, digits = 1) =>
  `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('vi-VN', { maximumFractionDigits: digits })} tr`
