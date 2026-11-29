import './style.css'
import {
  DEFAULTS, SCENARIOS, OFFBOARD_IDX, monthList, simulate, summarize, runway,
  severance, avgMonthlyCost, minOwnIncome, fmt,
} from './model.js'
import { CHECKLIST } from './checklist.js'

const LS_PARAMS = 'lifeplan.params.v1'
const LS_CHECK = 'lifeplan.check.v1'
const LS_SEL = 'lifeplan.sel.v1'

const load = (k, fb) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb } catch { return fb }
}
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }

const state = {
  p: { ...DEFAULTS, ...load(LS_PARAMS, {}) },
  sel: load(LS_SEL, 'B'),
  checks: load(LS_CHECK, {}),
}

const $ = (s, el = document) => el.querySelector(s)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

/* ---------- Layout ---------- */
$('#app').innerHTML = `
  <header class="top">
    <div>
      <a class="back" href="./">← Trang chủ</a>
      <p class="eyebrow">Kế hoạch cá nhân · 12/2026 → 2028</p>
      <h1>Các luồng có thể xảy ra</h1>
      <p class="lead">Mô phỏng dòng tiền của hai vợ chồng theo từng kịch bản. Đơn vị: triệu VND. Sửa số ở cột trái, mọi thứ cập nhật ngay.</p>
    </div>
    <div class="today">Hôm nay<br><b>27/11/2026</b></div>
  </header>
  <div class="layout">
    <aside class="panel" id="inputs"></aside>
    <main>
      <section class="kpis" id="kpis"></section>
      <section class="card">
        <div class="card-h"><h2>Sơ đồ quyết định</h2><span class="hint">Bấm vào một kịch bản để xem chi tiết</span></div>
        <div class="scroll-x"><div id="flow"></div></div>
      </section>
      <section class="card">
        <div class="card-h"><h2>Timeline các luồng</h2><span class="legend" id="seg-legend"></span></div>
        <div class="scroll-x"><div id="timeline"></div></div>
      </section>
      <section class="card">
        <div class="card-h"><h2>Số dư tài khoản theo tháng</h2><span class="legend" id="chart-legend"></span></div>
        <div id="chart" class="chart"></div>
      </section>
      <section class="grid2">
        <div class="card" id="scenario-detail"></div>
        <div class="card" id="insights"></div>
      </section>
      <section class="card">
        <div class="card-h"><h2>Dòng tiền chi tiết · <span id="table-title"></span></h2></div>
        <div class="scroll-x"><div id="table"></div></div>
      </section>
      <section class="card">
        <div class="card-h"><h2>Việc cần làm theo giai đoạn</h2><span class="hint" id="check-progress"></span></div>
        <div id="checklist" class="checklist"></div>
      </section>
      <p class="foot">Giả định: lương nhận trong tháng làm việc; đền bù tính theo lương NET/GROSS bạn chọn; học phí đóng đầu học kỳ. Dữ liệu chỉ lưu trên trình duyệt này.</p>
    </main>
  </div>
  <div class="tooltip" id="tip" hidden></div>
`

/* ---------- Inputs ---------- */
const FIELDS = [
  ['Tài chính hiện tại', [
    ['savings', 'Tiền tiết kiệm hiện có', 'num'],
    ['netSalary', 'Lương NET hiện tại của bạn', 'num'],
    ['grossSalary', 'Lương GROSS hiện tại của bạn', 'num'],
    ['spouseIncome', 'Thu nhập của vợ / tháng', 'num'],
    ['spouseFromIdx', 'Vợ bắt đầu có thu nhập từ', 'monthLong'],
  ]],
  ['Đền bù khi offboard', [
    ['severanceMonths', 'Số tháng đền bù', 'num'],
    ['severanceBasis', 'Tính theo', 'basis'],
    ['severanceIdx', 'Tháng nhận tiền', 'month'],
  ]],
  ['Chi phí', [
    ['living', 'Ăn uống, trọ / tháng', 'num'],
    ['otherMonthly', 'Chi phí khác / tháng', 'num'],
    ['tuition', 'Học phí / học kỳ', 'num'],
    ['tuitionMonths', 'Tháng đóng học phí', 'text'],
  ]],
  ['Giả định kịch bản', [
    ['searchMonths', 'Hạn tìm việc sau offboard (tháng)', 'num'],
    ['newSalary', 'Lương NET việc FE mới', 'num'],
    ['planBIncome', 'Thu nhập việc khác (Plan B)', 'num'],
    ['startupBurn', 'Chi phí startup / tháng', 'num'],
    ['startupMonths', 'Thời gian thử startup (tháng)', 'num'],
  ]],
  ['Bảo hiểm thất nghiệp', [
    ['bhtn', 'Tính trợ cấp thất nghiệp', 'bool'],
    ['bhtnAmount', 'Số tiền / tháng (ước tính)', 'num'],
    ['bhtnMonths', 'Số tháng nhận', 'num'],
  ]],
]

function renderInputs() {
  const months = monthList(4)
  $('#inputs').innerHTML = FIELDS.map(([group, fields]) => `
    <fieldset>
      <legend>${group}</legend>
      ${fields.map(([k, label, type]) => {
        const v = state.p[k]
        let ctl
        if (type === 'num') ctl = `<input type="number" step="0.5" min="0" data-k="${k}" value="${v}"><span class="unit">${/Months|months/.test(k) ? 'th' : 'tr'}</span>`
        else if (type === 'text') ctl = `<input type="text" data-k="${k}" value="${esc(v)}" placeholder="vd: 2,8">`
        else if (type === 'bool') ctl = `<label class="switch"><input type="checkbox" data-k="${k}" ${v ? 'checked' : ''}><span></span></label>`
        else if (type === 'basis') ctl = `<select data-k="${k}"><option value="net" ${v === 'net' ? 'selected' : ''}>Lương NET</option><option value="gross" ${v === 'gross' ? 'selected' : ''}>Lương GROSS</option></select>`
        else if (type === 'monthLong') ctl = `<select data-k="${k}">${monthList(state.p.horizon).map((m) => `<option value="${m.i}" ${+v === m.i ? 'selected' : ''}>${m.label}</option>`).join('')}</select>`
        else ctl = `<select data-k="${k}">${months.map((m) => `<option value="${m.i}" ${+v === m.i ? 'selected' : ''}>${m.label}</option>`).join('')}</select>`
        return `<label class="field ${type}"><span>${label}</span><div class="ctl">${ctl}</div></label>`
      }).join('')}
    </fieldset>`).join('') + `
    <p class="note">Trợ cấp thất nghiệp ≈ 60% lương đóng BHXH, có trần; thời gian nhận tuỳ số năm đóng. Hãy kiểm tra lại với BHXH trước khi tính vào kế hoạch.</p>
    <button class="btn ghost" id="reset">Khôi phục số liệu gốc</button>`

  $('#inputs').addEventListener('input', onInput)
  $('#inputs').addEventListener('change', onInput)
  $('#reset').addEventListener('click', () => {
    state.p = { ...DEFAULTS }
    save(LS_PARAMS, state.p)
    renderInputs()
    render()
  })
}

function onInput(e) {
  const k = e.target.dataset.k
  if (!k) return
  const def = DEFAULTS[k]
  let v
  if (typeof def === 'boolean') v = e.target.checked
  else if (typeof def === 'number') v = Math.max(0, parseFloat(e.target.value) || 0)
  else v = e.target.value
  if (['searchMonths', 'startupMonths', 'bhtnMonths'].includes(k)) v = Math.max(1, Math.round(v))
  state.p[k] = v
  save(LS_PARAMS, state.p)
  render()
}

/* ---------- Render ---------- */
function select(id) {
  state.sel = id
  save(LS_SEL, id)
  render()
}

function render() {
  const p = state.p
  const sims = Object.fromEntries(SCENARIOS.map((s) => [s.id, simulate(s.id, p)]))
  const sums = Object.fromEntries(SCENARIOS.map((s) => [s.id, summarize(sims[s.id])]))
  const rw = runway(p)
  renderKpis(p, rw)
  renderFlow(sums)
  renderTimeline(p)
  renderChart(p, sims)
  renderDetail(p, sims, sums)
  renderInsights(p, rw, sums)
  renderTable(sims[state.sel])
  renderChecklist()
}

function renderKpis(p, rw) {
  const sev = severance(p)
  const spouseEarly = p.spouseIncome * Math.max(0, OFFBOARD_IDX - p.spouseFromIdx)
  const cash = p.savings + p.netSalary * OFFBOARD_IDX + spouseEarly + sev
  const avg = avgMonthlyCost(p)
  const need = minOwnIncome(p)
  const rwText = rw.months === Infinity ? '∞' : `${rw.months} tháng`
  $('#kpis').innerHTML = [
    ['Tiền có trong tay khi nghỉ việc', fmt(cash), `tiết kiệm + 2 tháng lương${spouseEarly ? ' + thu nhập của vợ' : ''} + đền bù ${fmt(sev)}`],
    ['Chi phí trung bình / tháng', fmt(avg), `${fmt(p.living)} sinh hoạt + học phí chia đều`],
    ['Runway nếu không có thu nhập', rwText, rw.lastOk ? `đủ sống đến hết ${rw.lastOk.label}` : 'không bao giờ âm'],
    ['Thu nhập tối thiểu để không âm', `${fmt(need)}/th`, p.spouseIncome > 0 ? `đã trừ ${fmt(p.spouseIncome)} vợ đóng góp` : 'mốc sàn khi chọn công việc khác'],
  ].map(([t, v, s], i) => `
    <div class="kpi ${i === 2 ? 'accent' : ''}"><span>${t}</span><b>${v}</b><small>${s}</small></div>`).join('')
}

/* Flow diagram (SVG) */
function renderFlow(sums) {
  const p = state.p
  const deadline = monthList(OFFBOARD_IDX + p.searchMonths + 1)[OFFBOARD_IDX + p.searchMonths - 1].label
  const sc = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]))
  const box = (x, y, w, h, lines, cls = '', id = '') => {
    const sel = id && id === state.sel ? ' selected' : ''
    const ty = y + h / 2 - ((lines.length - 1) * 16) / 2 + 5
    return `<g class="node ${cls}${sel}" ${id ? `data-id="${id}" tabindex="0" role="button"` : ''}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>
      ${lines.map((l, i) => `<text x="${x + w / 2}" y="${ty + i * 16}" class="${i === 0 ? 't1' : 't2'}">${esc(l)}</text>`).join('')}
    </g>`
  }
  const diamond = (cx, cy, lines) => `<g class="node dec">
      <polygon points="${cx},${cy - 48} ${cx + 62},${cy} ${cx},${cy + 48} ${cx - 62},${cy}"/>
      ${lines.map((l, i) => `<text x="${cx}" y="${cy - 3 + i * 14}" class="t2">${esc(l)}</text>`).join('')}
    </g>`
  const scen = (x, y, id) => {
    const s = sums[id]
    return box(x, y, 180, 68, [`${id} · ${sc[id].short}`, `Cuối kỳ: ${fmt(s.end, 0)}`, s.firstNeg ? `Âm từ ${s.firstNeg.label}` : `Thấp nhất: ${fmt(s.min.balance, 0)}`],
      `scen s-${id.toLowerCase()}${s.firstNeg ? ' danger' : ''}`, id)
  }
  const edge = (d, label, lx, ly) => `<path d="${d}" class="edge" marker-end="url(#arr)"/>${label ? `<text x="${lx}" y="${ly}" class="elabel">${label}</text>` : ''}`

  $('#flow').innerHTML = `
  <svg viewBox="0 0 1000 360" class="flow" aria-label="Sơ đồ quyết định">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="arrowhead"/></marker></defs>
    ${edge('M130,180 H158')}
    ${edge('M330,180 H331')}
    ${edge('M395,132 V54 H478', 'Có', 402, 100)}
    ${edge('M457,180 H478', 'Chưa', 440, 172)}
    ${edge('M395,228 V304 H478', 'Muốn startup', 402, 262)}
    ${edge('M670,180 H681')}
    ${edge('M743,132 V54 H808', 'Có', 750, 100)}
    ${edge('M805,180 H808', '', 0, 0)}
    ${edge('M743,228 V304 H808', 'Không làm gì', 750, 262)}
    <text x="780" y="172" class="elabel">Không</text>
    ${box(10, 150, 120, 60, ['Hôm nay', '27/11/2026'], 'now')}
    ${box(160, 136, 170, 88, ['12/2026 – 01/2027', '2 tháng free, vẫn lương', 'Phỏng vấn + build dự án', 'Validate ý tưởng'], 'phase')}
    ${diamond(395, 180, ['Có offer', 'trước 31/01?'])}
    ${scen(480, 20, 'A')}
    ${box(480, 136, 190, 88, [`02 – ${deadline}`, 'Tìm việc toàn thời gian', 'Sống bằng đền bù', 'Đăng ký BHTN'], 'phase')}
    ${scen(480, 270, 'D')}
    ${diamond(743, 180, ['Có việc FE', `trước hết ${deadline}?`])}
    ${scen(810, 20, 'B')}
    ${scen(810, 146, 'C')}
    ${scen(810, 270, 'E')}
  </svg>`
  $('#flow').querySelectorAll('[data-id]').forEach((g) => {
    g.addEventListener('click', () => select(g.dataset.id))
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.dataset.id) } })
  })
}

/* Timeline (Gantt) */
const KIND_LABEL = { current: 'Công ty cũ (free)', search: 'Tìm việc', job: 'Việc FE mới', planb: 'Việc khác', startup: 'Startup', none: 'Không thu nhập' }

function renderTimeline(p) {
  const months = monthList(p.horizon)
  const n = months.length
  const sims = SCENARIOS.map((s) => [s, simulate(s.id, p)])
  const cols = `grid-template-columns: 150px repeat(${n}, minmax(44px, 1fr))`
  const bars = (rows) => {
    const out = []
    let start = 0
    for (let i = 1; i <= rows.length; i++) {
      if (i === rows.length || rows[i].seg.kind !== rows[start].seg.kind) {
        const k = rows[start].seg.kind
        out.push(`<div class="bar k-${k}" style="grid-column:${start + 1} / ${i + 1}" title="${KIND_LABEL[k]}: ${rows[start].label} → ${rows[i - 1].label}">${i - start >= 2 ? KIND_LABEL[k] : ''}</div>`)
        start = i
      }
    }
    return out.join('')
  }
  const events = (pick) => months.map((m) => {
    const ev = pick(m)
    return ev ? `<div class="ev ${ev.cls}" style="grid-column:${m.i + 2}" title="${esc(ev.title)}">${ev.text}</div>` : ''
  }).join('')
  const base = sims[0][1]
  const deadlineIdx = OFFBOARD_IDX + p.searchMonths - 1

  $('#timeline').innerHTML = `
    <div class="tl" style="${cols}">
      <div class="tl-label head"></div>
      ${months.map((m) => `<div class="tl-month ${m.m === 1 ? 'year' : ''}">${m.label}</div>`).join('')}

      <div class="tl-label">Mốc quan trọng</div>
      ${events((m) => m.i === OFFBOARD_IDX - 1 ? { cls: 'mile', text: 'Offboard', title: '31/01/2027 · Rời công ty' }
        : m.i === deadlineIdx ? { cls: 'mile warn', text: 'Hạn', title: `Hết ${m.label}: hạn chót tìm việc FE` }
        : m.i === OFFBOARD_IDX + p.startupMonths - 1 ? { cls: 'mile d', text: 'Chốt SU', title: 'Hết thời gian thử startup: quyết định tiếp tục hay đi làm' } : null)}

      <div class="tl-label">Tiền vào lớn</div>
      ${events((m) => m.i === p.severanceIdx ? { cls: 'in', text: `+${Math.round(severance(p))}`, title: `Đền bù ${fmt(severance(p))}` } : null)}

      <div class="tl-label">Chi lớn</div>
      ${events((m) => base[m.i].exp.find((e) => e.big) ? { cls: 'out', text: `−${p.tuition}`, title: `Học phí ${fmt(p.tuition)}` } : null)}

      ${sims.map(([s, rows]) => `
        <div class="tl-label scen-label ${s.id === state.sel ? 'selected' : ''}" data-id="${s.id}">
          <i style="background:${s.color}"></i>${s.id} · ${s.short}
        </div>
        <div class="tl-row ${s.id === state.sel ? 'selected' : ''}" data-id="${s.id}" style="grid-column: 2 / ${n + 2}; grid-template-columns: repeat(${n}, minmax(44px,1fr))">
          ${bars(rows)}
          ${rows.filter((r) => r.balance < 0).length ? `<div class="neg-mark" style="grid-column:${rows.find((r) => r.balance < 0).i + 1}" title="Bắt đầu âm tiền">⚠</div>` : ''}
        </div>`).join('')}
    </div>`
  $('#seg-legend').innerHTML = Object.entries(KIND_LABEL).map(([k, l]) => `<span><i class="k-${k}"></i>${l}</span>`).join('')
  $('#timeline').querySelectorAll('[data-id]').forEach((el) => el.addEventListener('click', () => select(el.dataset.id)))
}

/* Chart */
function renderChart(p, sims) {
  const W = 900, H = 320, L = 56, R = 16, T = 16, B = 34
  const months = monthList(p.horizon)
  const all = Object.values(sims).flat().map((r) => r.balance).concat([0, p.savings])
  let min = Math.min(...all), max = Math.max(...all)
  const step = niceStep((max - min) / 5)
  min = Math.floor(min / step) * step
  max = Math.ceil(max / step) * step
  const x = (i) => L + (i * (W - L - R)) / (months.length - 1)
  const y = (v) => T + ((max - v) * (H - T - B)) / (max - min || 1)
  const ticks = []
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(v)
  const order = SCENARIOS.filter((s) => s.id !== state.sel).concat(SCENARIOS.filter((s) => s.id === state.sel))
  const tuitionIdx = sims.A.filter((r) => r.exp.some((e) => e.big)).map((r) => r.i)

  $('#chart').innerHTML = `
  <svg viewBox="0 0 ${W} ${H}" class="chart-svg">
    ${ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="${v === 0 ? 'zero' : 'grid'}"/><text x="${L - 8}" y="${y(v) + 4}" class="ytick">${Math.round(v)}</text>`).join('')}
    ${tuitionIdx.map((i) => `<line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}" class="tuition"/>`).join('')}
    <line x1="${x(OFFBOARD_IDX - 0.5)}" x2="${x(OFFBOARD_IDX - 0.5)}" y1="${T}" y2="${H - B}" class="offboard"/>
    <text x="${x(OFFBOARD_IDX - 0.5) + 4}" y="${T + 12}" class="mark-label">offboard</text>
    ${months.map((m) => m.i % (months.length > 12 ? 2 : 1) === 0 ? `<text x="${x(m.i)}" y="${H - 12}" class="xtick">${m.label}</text>` : '').join('')}
    ${order.map((s) => {
      const rows = sims[s.id]
      const d = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r.balance).toFixed(1)}`).join(' ')
      const on = s.id === state.sel
      return `<path d="${d}" class="line ${on ? 'on' : ''}" style="stroke:${s.color}"/>
        ${on ? rows.map((r, i) => `<circle cx="${x(i)}" cy="${y(r.balance)}" r="3" style="fill:${s.color}"/>`).join('') : ''}
        <text x="${W - R - 2}" y="${y(rows[rows.length - 1].balance) - 6}" class="end-label ${on ? 'on' : ''}" style="fill:${s.color}">${s.id}</text>`
    }).join('')}
    <line class="hover-line" x1="0" x2="0" y1="${T}" y2="${H - B}" visibility="hidden"/>
    ${months.map((m, i) => `<rect class="hit" data-i="${i}" x="${x(i) - (W - L - R) / (months.length - 1) / 2}" y="${T}" width="${(W - L - R) / (months.length - 1)}" height="${H - T - B}"/>`).join('')}
  </svg>`
  $('#chart-legend').innerHTML = SCENARIOS.map((s) => `<button class="lg ${s.id === state.sel ? 'on' : ''}" data-id="${s.id}"><i style="background:${s.color}"></i>${s.id} · ${s.short}</button>`).join('')
  $('#chart-legend').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => select(b.dataset.id)))

  const tip = $('#tip')
  const hl = $('#chart .hover-line')
  $('#chart').querySelectorAll('.hit').forEach((r) => {
    r.addEventListener('mouseenter', () => {
      const i = +r.dataset.i
      hl.setAttribute('x1', x(i)); hl.setAttribute('x2', x(i)); hl.setAttribute('visibility', 'visible')
      tip.innerHTML = `<b>${months[i].label}</b>` + SCENARIOS.map((s) => {
        const v = sims[s.id][i].balance
        return `<div class="${s.id === state.sel ? 'on' : ''}"><i style="background:${s.color}"></i>${s.id} · ${s.short}<span class="${v < 0 ? 'neg' : ''}">${fmt(v, 0)}</span></div>`
      }).join('')
      tip.hidden = false
    })
    r.addEventListener('mousemove', (e) => {
      const tw = tip.offsetWidth
      const left = e.clientX + 16 + tw > window.innerWidth ? e.clientX - tw - 16 : e.clientX + 16
      tip.style.left = `${left}px`; tip.style.top = `${e.clientY + 12}px`
    })
    r.addEventListener('mouseleave', () => { tip.hidden = true; hl.setAttribute('visibility', 'hidden') })
  })
}

function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(Math.max(raw, 1)))
  const n = raw / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow
}

/* Scenario detail */
function renderDetail(p, sims, sums) {
  const s = SCENARIOS.find((x) => x.id === state.sel)
  const sum = sums[s.id]
  const rows = sims[s.id]
  const totalIn = rows.reduce((a, r) => a + r.income, 0)
  const totalOut = rows.reduce((a, r) => a + r.expense, 0)
  const status = sum.firstNeg ? ['danger', `Hết tiền từ ${sum.firstNeg.label}`]
    : sum.min.balance < avgMonthlyCost(p) * 3 ? ['warn', 'Có lúc quỹ dưới 3 tháng chi phí']
    : ['ok', 'An toàn trong suốt giai đoạn']
  $('#scenario-detail').innerHTML = `
    <div class="card-h"><h2><i class="dot" style="background:${s.color}"></i>Kịch bản ${s.id}: ${s.name}</h2></div>
    <p class="muted">${s.desc}</p>
    <div class="badge ${status[0]}">${status[1]}</div>
    <dl class="stats">
      <div><dt>Số dư cuối (${rows[rows.length - 1].label})</dt><dd class="${sum.end < 0 ? 'neg' : ''}">${fmt(sum.end)}</dd></div>
      <div><dt>Thấp nhất (${sum.min.label})</dt><dd class="${sum.min.balance < 0 ? 'neg' : ''}">${fmt(sum.min.balance)}</dd></div>
      <div><dt>Tổng thu</dt><dd>${fmt(totalIn)}</dd></div>
      <div><dt>Tổng chi</dt><dd>${fmt(totalOut)}</dd></div>
    </dl>
    <h3>Nên làm gì trong kịch bản này</h3>
    <ul class="advice">${ADVICE[s.id](p, sum).map((a) => `<li>${a}</li>`).join('')}</ul>`
}

const ADVICE = {
  A: (p) => [
    `Giữ nguyên đền bù ${fmt(severance(p))} làm quỹ khẩn cấp, không tiêu vào sinh hoạt.`,
    'Có thu nhập ổn định: dùng buổi tối/cuối tuần tiếp tục validate ý tưởng startup, chưa nghỉ việc vội.',
    'Đặt mục tiêu quỹ dự phòng ≥ 6 tháng chi phí trước khi cân nhắc nghỉ để làm startup.',
  ],
  B: (p) => [
    `Giai đoạn 02/27 – ${monthList(OFFBOARD_IDX + p.searchMonths)[OFFBOARD_IDX + p.searchMonths - 1].label} sống bằng đền bù, giữ chi tiêu ở mức ${fmt(p.living)}/tháng.`,
    'Đặt nhịp: 10–15 đơn ứng tuyển/tuần, theo dõi pipeline (ứng tuyển → phỏng vấn → offer).',
    'Đăng ký trợ cấp thất nghiệp trong vòng 3 tháng kể từ ngày nghỉ việc.',
    'Chấp nhận offer lương thấp hơn một chút nếu sát hạn chót. Mức thu nhập ổn định quan trọng hơn.',
  ],
  C: (p) => [
    `Plan B cần thu nhập ≥ ${fmt(minOwnIncome(p))}/tháng để không bị âm quỹ${p.spouseIncome > 0 ? ' (đã tính phần vợ đóng góp)' : ''}.`,
    'Lựa chọn tận dụng kỹ năng FE: freelance (Upwork, outsource), contract ngắn hạn, dạy FE, nhận làm website/landing page cho SME.',
    'Vẫn tiếp tục ứng tuyển FE song song, Plan B chỉ là cầu nối.',
  ],
  D: (p, sum) => [
    `Giới hạn ngân sách startup: ${fmt(p.startupBurn)}/tháng × ${p.startupMonths} tháng = ${fmt(p.startupBurn * p.startupMonths)}.`,
    'Đặt tiêu chí "kill" rõ ràng trước khi bắt đầu, ví dụ: sau 3 tháng phải có 10 khách trả tiền.',
    'Tách riêng quỹ học phí, không dùng cho startup.',
    sum.firstNeg ? '⚠ Với số liệu hiện tại kịch bản này hết tiền. Hãy giảm thời gian thử hoặc chi phí.' : 'Bắt đầu validate ngay trong 2 tháng free để giảm rủi ro.',
  ],
  E: (p) => {
    const rw = runway(p)
    return [
      rw.lastOk ? `Không có thu nhập thì tiền đủ đến hết <b>${rw.lastOk.label}</b> (${rw.months} tháng sau offboard).` : 'Quỹ đủ dùng vô thời hạn.',
      'Đây là phương án để đo rủi ro, không phải kế hoạch. Mục tiêu là không bao giờ rơi vào luồng này.',
      'Nếu sau 3 tháng vẫn chưa có thu nhập: cắt chi phí, nhận bất kỳ việc freelance nào để có dòng tiền.',
    ]
  },
}

/* Insights */
function renderInsights(p, rw, sums) {
  const need = minOwnIncome(p)
  const safe = SCENARIOS.filter((s) => !sums[s.id].firstNeg).map((s) => s.id)
  const bad = SCENARIOS.filter((s) => sums[s.id].firstNeg).map((s) => s.id)
  const items = [
    ['💰', `Đền bù + 2 tháng lương free cho bạn <b>${fmt(p.netSalary * 2 + severance(p))}</b>. Đây là runway chính.`],
    ['🛟', rw.lastOk ? `Kể cả trường hợp xấu nhất, gia đình vẫn trụ được <b>${rw.months} tháng</b> sau offboard (đến hết ${rw.lastOk.label}). Hạn tìm việc ${p.searchMonths} tháng nằm trong vùng an toàn.` : 'Tiền tiết kiệm đủ để không bao giờ âm.'],
    ['🎯', need > 0
      ? `Mọi công việc mang lại ≥ <b>${fmt(need)}/tháng</b> đều giúp quỹ không bị hụt${p.spouseIncome > 0 ? `, nhờ vợ đóng góp ${fmt(p.spouseIncome)}/tháng` : ''}. Lương FE hiện tại gấp ${(p.netSalary / need).toFixed(1)} lần mức này.`
      : `Thu nhập của vợ ${fmt(p.spouseIncome)}/tháng đã đủ trang trải chi phí trung bình. Mọi thu nhập thêm của bạn đều là tiền tích luỹ.`],
    ['🎓', `Học phí ${fmt(p.tuition)}/kỳ là khoản lớn nhất. Nên tách riêng ${fmt(p.tuition * 2)} cho 2 học kỳ tới ngay khi nhận đền bù.`],
    ['📊', `Kịch bản không âm tiền: <b>${safe.join(', ') || 'không có'}</b>.${bad.length ? ` Có rủi ro âm tiền: <b>${bad.join(', ')}</b>.` : ''}`],
  ]
  $('#insights').innerHTML = `
    <div class="card-h"><h2>Nhận định</h2></div>
    <ul class="insights">${items.map(([i, t]) => `<li><span>${i}</span><p>${t}</p></li>`).join('')}</ul>
    <div class="worry">
      <b>Về nỗi lo "không có việc mới"</b>
      <p>Theo số liệu hiện tại, chưa có việc trong 2 tháng không phải là khủng hoảng tài chính. Rủi ro thật là kéo dài nhiều tháng mà không có bất kỳ dòng tiền nào. Vì vậy hãy chọn sẵn Plan B ngay bây giờ để có thể bắt đầu ngay khi hết hạn.</p>
    </div>`
}

/* Table */
function renderTable(rows) {
  const s = SCENARIOS.find((x) => x.id === state.sel)
  $('#table-title').textContent = `Kịch bản ${s.id}`
  $('#table').innerHTML = `
    <table>
      <thead><tr><th>Tháng</th><th>Trạng thái</th><th>Thu</th><th>Chi</th><th class="r">Chênh lệch</th><th class="r">Số dư</th></tr></thead>
      <tbody>${rows.map((r) => `
        <tr class="${r.balance < 0 ? 'neg-row' : ''}">
          <td>${r.label}</td>
          <td><span class="pill k-${r.seg.kind}">${KIND_LABEL[r.seg.kind]}</span></td>
          <td>${r.inc.map((x) => `<div class="${x.big ? 'big' : ''}">${esc(x.label)}: <b>+${fmt(x.amount)}</b></div>`).join('') || '<span class="muted">—</span>'}</td>
          <td>${r.exp.map((x) => `<div class="${x.big ? 'big' : ''}">${esc(x.label)}: <b>−${fmt(x.amount)}</b></div>`).join('')}</td>
          <td class="r ${r.net < 0 ? 'neg' : 'pos'}">${r.net >= 0 ? '+' : ''}${fmt(r.net)}</td>
          <td class="r ${r.balance < 0 ? 'neg' : ''}"><b>${fmt(r.balance)}</b></td>
        </tr>`).join('')}
      </tbody>
    </table>`
}

/* Checklist */
function renderChecklist() {
  const total = CHECKLIST.reduce((a, g) => a + g.items.length, 0)
  const done = CHECKLIST.reduce((a, g) => a + g.items.filter((_, i) => state.checks[`${g.id}.${i}`]).length, 0)
  $('#check-progress').textContent = `${done}/${total} đã xong`
  $('#checklist').innerHTML = CHECKLIST.map((g) => `
    <div class="group">
      <h3>${g.title}<small>${g.when}</small></h3>
      ${g.items.map((it, i) => {
        const k = `${g.id}.${i}`
        return `<label class="check ${state.checks[k] ? 'done' : ''}"><input type="checkbox" data-c="${k}" ${state.checks[k] ? 'checked' : ''}><span>${it}</span></label>`
      }).join('')}
    </div>`).join('')
  $('#checklist').querySelectorAll('input').forEach((c) => c.addEventListener('change', () => {
    state.checks[c.dataset.c] = c.checked
    save(LS_CHECK, state.checks)
    renderChecklist()
  }))
}

renderInputs()
render()
