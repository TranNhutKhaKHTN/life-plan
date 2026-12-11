import './style.css'
import './pages.css'
import { GOAL, FOCUS, PAUSE, MIX, REALITY, PHASES, WEEK, RULES } from './channel-data.js'

const LS_CHECK = 'lifeplan.channel.checks.v1'
const LS_LOG = 'lifeplan.channel.log.v1'
const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const num = (n) => (n == null || n === '' ? '—' : Number(n).toLocaleString('vi-VN'))
const dmy = (s) => s.split('-').reverse().join('/')
const ym = (s) => { const [y, m] = s.split('-'); return `${m}/${y}` }

const todayIso = new Date().toLocaleDateString('sv-SE')
const current = PHASES.find((p) => todayIso >= p.from && todayIso <= p.to) || (todayIso < PHASES[0].from ? PHASES[0] : PHASES.at(-1))

const checks = load(LS_CHECK, {})
// log: [{ month: 'YYYY-MM', followers, longViews, hold, list, revenue }]
let log = load(LS_LOG, [])
let selected = current.id

const app = document.querySelector('#app')
app.innerHTML = `
  <header class="top">
    <div>
      <a class="back" href="./">← Trang chủ</a>
      <p class="eyebrow">Kênh nội dung</p>
      <h1>Lộ trình kênh 1 tỷ/năm</h1>
      <p class="lead">Mục tiêu: doanh thu kênh đạt ${GOAL.monthly} tr/tháng (≈ 1 tỷ/năm) vào ${GOAL.by}. Lộ trình có 5 giai đoạn, giai đoạn nào cũng có cổng KPI. Chưa qua cổng thì chưa sang giai đoạn sau.</p>
    </div>
    <div class="today">Giai đoạn hiện tại<br><b>GĐ${current.no} · ${esc(current.title)}</b></div>
  </header>
  <main class="plan-page ch-page">
    <section class="kpis" id="kpis"></section>

    <section class="card">
      <div class="card-h"><h2>Lộ trình 5 giai đoạn</h2><span class="hint">Bấm một giai đoạn để xem cổng KPI và việc cần làm</span></div>
      <div class="ch-steps" id="steps"></div>
      <div class="ch-phase" id="phase"></div>
    </section>

    <section class="grid2">
      <div class="card">
        <div class="card-h"><h2>Cơ cấu ${GOAL.monthly} tr/tháng</h2><span class="hint">mục tiêu ${GOAL.by}</span></div>
        <div class="ch-mix">${MIX.map((m) => `<i style="flex:${m.value};background:${m.color}" title="${esc(m.label)}"></i>`).join('')}</div>
        <div class="ch-mix-list">${MIX.map((m) => `
          <div><span class="dot" style="background:${m.color}"></span><div><b>${esc(m.label)} · ${m.value} tr</b><p>${esc(m.how)}</p></div></div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h2>Chỉ dựa vào view thì cần bao nhiêu?</h2><span class="hint">ước tính, khán giả VN</span></div>
        <div class="table-wrap"><table class="ch-table">
          <thead><tr><th>Nguồn</th><th>Thu / 1.000 view</th><th>Cần cho 1 tỷ</th><th>Thực tế</th></tr></thead>
          <tbody>${REALITY.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
        <p class="worry"><b>Kết luận</b><br>Video ngắn chỉ để kéo người xem. Tiền đến từ video dài, booking và sản phẩm riêng.</p>
      </div>
    </section>

    <section class="card">
      <div class="card-h"><h2>Trọng tâm: 2 kênh, không phải 10 series</h2><span class="hint">hiện có ~130 video rải ở 10 series</span></div>
      <div class="ch-focus">${FOCUS.map((f) => `
        <div class="ch-focus-card" style="--c:${f.color}">
          <small>${esc(f.role)}</small>
          <h3>${esc(f.name)}</h3>
          <p>${esc(f.why)}</p>
          <dl class="kv"><div><dt>Nguồn tiền</dt><dd>${esc(f.money)}</dd></div><div><dt>Ghi chú</dt><dd>${esc(f.merge)}</dd></div></dl>
        </div>`).join('')}
      </div>
      <p class="foot" style="margin-top:12px">${esc(PAUSE)}</p>
    </section>

    <section class="grid2">
      <div class="card">
        <div class="card-h"><h2>Lịch tuần khi đi làm</h2><span class="hint">~12 giờ/tuần, GĐ1–GĐ2</span></div>
        <div class="ch-week">${WEEK.map(([d, h, t]) => `<div><b>${esc(d)}</b><span>${esc(h)}</span><p>${esc(t)}</p></div>`).join('')}</div>
      </div>
      <div class="card">
        <div class="card-h"><h2>Quy tắc dừng & an toàn</h2></div>
        <div class="risks">${RULES.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
      </div>
    </section>

    <section class="card">
      <div class="card-h"><h2>Nhật ký số liệu hằng tháng</h2><span class="hint">Cuối mỗi tháng nhập 1 dòng, tổng các nền tảng của kênh chính</span></div>
      <form class="ch-form" id="log-form">
        <label>Tháng<input type="month" name="month" required></label>
        <label>Follower<input type="number" name="followers" min="0" placeholder="10000"></label>
        <label>View video dài<input type="number" name="longViews" min="0" placeholder="50000"></label>
        <label>Giữ chân 3s (%)<input type="number" name="hold" min="0" max="100" placeholder="45"></label>
        <label>Danh sách riêng<input type="number" name="list" min="0" placeholder="500"></label>
        <label>Doanh thu (tr)<input type="number" name="revenue" min="0" step="0.1" placeholder="0"></label>
        <button class="btn primary" type="submit">Lưu tháng</button>
      </form>
      <div class="table-wrap" id="log"></div>
      <p class="foot">Dữ liệu chỉ lưu trên trình duyệt này. Lưu lại tháng đã có thì dòng cũ bị ghi đè.</p>
    </section>
  </main>`

function latest() { return [...log].sort((a, b) => b.month.localeCompare(a.month))[0] }

function renderKpis() {
  const last = latest()
  const total = log.reduce((a, r) => a + (+r.revenue || 0), 0)
  const done = PHASES.reduce((a, p) => a + p.tasks.filter((_, i) => checks[`${p.id}.${i}`]).length, 0)
  const all = PHASES.reduce((a, p) => a + p.tasks.length, 0)
  const pct = Math.min(100, ((+last?.revenue || 0) / GOAL.monthly) * 100)
  document.querySelector('#kpis').innerHTML = `
    <div class="kpi accent"><span>Doanh thu tháng gần nhất</span><b>${last ? `${num(last.revenue)} tr` : '—'}</b>
      <div class="ch-bar"><i style="width:${pct}%"></i></div><small>${pct.toFixed(0)}% của ${GOAL.monthly} tr/tháng</small></div>
    <div class="kpi"><span>Follower kênh chính</span><b>${num(last?.followers)}</b><small>mốc kế: ${esc(PHASES.slice(PHASES.indexOf(current)).flatMap((p) => p.gate).find(([k]) => k.startsWith('Follower'))?.[1] ?? '—')}</small></div>
    <div class="kpi"><span>Doanh thu cộng dồn</span><b>${num(+total.toFixed(1))} tr</b><small>từ ${log.length} tháng đã ghi</small></div>
    <div class="kpi"><span>Việc đã xong</span><b>${done}/${all}</b><small>${PHASES.length} giai đoạn</small></div>`
}

function renderSteps() {
  document.querySelector('#steps').innerHTML = PHASES.map((p) => {
    const done = p.tasks.filter((_, i) => checks[`${p.id}.${i}`]).length
    const state = p.to < todayIso ? 'past' : p.id === current.id ? 'now' : 'next'
    return `<button class="ch-step ${state} ${p.id === selected ? 'on' : ''}" data-phase="${p.id}">
      <small>GĐ${p.no} · ${ym(p.from.slice(0, 7))} → ${ym(p.to.slice(0, 7))}</small>
      <b>${esc(p.title)}</b>
      <span>${esc(p.gate[0][0])}: ${esc(p.gate[0][1])}</span>
      <span class="ch-step-prog"><i style="width:${(done / p.tasks.length) * 100}%"></i></span>
    </button>`
  }).join('')

  const p = PHASES.find((x) => x.id === selected)
  document.querySelector('#phase').innerHTML = `
    <div class="ch-phase-h">
      <div><h3>GĐ${p.no} · ${esc(p.title)}</h3><p class="muted">${dmy(p.from)} → ${dmy(p.to)} · ${esc(p.hours)}</p></div>
      ${p.id === current.id ? '<span class="badge ok">Đang ở đây</span>' : ''}
    </div>
    <div class="ch-phase-body">
      <div>
        <p><b>Mục tiêu:</b> ${esc(p.goal)}</p>
        <p class="muted">${esc(p.context)}</p>
        <h3>Cổng KPI để sang giai đoạn sau</h3>
        <div class="ch-gate">${p.gate.map(([k, v, n]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b>${n ? `<small>${esc(n)}</small>` : ''}</div>`).join('')}</div>
      </div>
      <div>
        <h3>Việc cần làm</h3>
        ${p.tasks.map((t, i) => {
          const k = `${p.id}.${i}`
          return `<label class="check ${checks[k] ? 'done' : ''}"><input type="checkbox" data-c="${k}" ${checks[k] ? 'checked' : ''}><span>${esc(t)}</span></label>`
        }).join('')}
      </div>
    </div>`
}

function renderLog() {
  const rows = [...log].sort((a, b) => b.month.localeCompare(a.month))
  document.querySelector('#log').innerHTML = rows.length ? `
    <table class="ch-table">
      <thead><tr><th>Tháng</th><th class="r">Follower</th><th class="r">View video dài</th><th class="r">Giữ chân 3s</th><th class="r">Danh sách</th><th class="r">Doanh thu</th><th></th></tr></thead>
      <tbody>${rows.map((r) => `<tr>
        <td>${ym(r.month)}</td><td class="r">${num(r.followers)}</td><td class="r">${num(r.longViews)}</td>
        <td class="r ${r.hold !== '' && +r.hold < 50 ? 'neg' : ''}">${r.hold === '' ? '—' : `${r.hold}%`}</td>
        <td class="r">${num(r.list)}</td><td class="r"><b>${r.revenue === '' ? '—' : `${num(r.revenue)} tr`}</b></td>
        <td class="r"><button class="linkish" data-del="${r.month}">Xoá</button></td></tr>`).join('')}
      </tbody>
    </table>` : '<div class="empty">Chưa có dữ liệu. Nhập số liệu tháng 12/2026 vào cuối tháng.</div>'
}

function render() { renderKpis(); renderSteps(); renderLog() }

app.addEventListener('click', (e) => {
  const ph = e.target.closest('[data-phase]')
  if (ph) { selected = ph.dataset.phase; renderSteps(); return }
  const del = e.target.closest('[data-del]')
  if (del && confirm(`Xoá số liệu tháng ${ym(del.dataset.del)}?`)) {
    log = log.filter((r) => r.month !== del.dataset.del)
    save(LS_LOG, log); render()
  }
})

app.addEventListener('change', (e) => {
  if (e.target.dataset.c) {
    checks[e.target.dataset.c] = e.target.checked
    save(LS_CHECK, checks); renderKpis(); renderSteps()
  }
})

document.querySelector('#log-form').addEventListener('submit', (e) => {
  e.preventDefault()
  const row = Object.fromEntries(new FormData(e.target))
  log = [...log.filter((r) => r.month !== row.month), row]
  save(LS_LOG, log); e.target.reset(); render()
})

render()
