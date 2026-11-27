import './style.css'
import './pages.css'
import { CATS, STATUSES, MILESTONES, SEED_TASKS } from './plan-data.js'

const LS = 'lifeplan.tasks.v1'
const LS_RANGE = 'lifeplan.tasks.range.v1'
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } }
const persist = () => { try { localStorage.setItem(LS, JSON.stringify(tasks)) } catch { /* ignore */ } }

/* ---------- Dates ---------- */
const DAY = 864e5
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const diff = (a, b) => Math.round((b - a) / DAY)
const dm = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
const now = new Date()
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
const monday = addDays(today, -((today.getDay() + 6) % 7))

const RANGES = [
  { id: 1, label: '1 tháng', days: 35, dw: 30 },
  { id: 3, label: '3 tháng', days: 98, dw: 12 },
  { id: 6, label: '6 tháng', days: 189, dw: 6 },
]

let tasks = load(LS, null) || structuredClone(SEED_TASKS)
let range = load(LS_RANGE, 3)
let catFilter = 'all'
let hideDone = false

const catOf = (id) => CATS.find((c) => c.id === id) || CATS[0]
const isOverdue = (t) => t.status !== 'done' && parse(t.end) < today

/* ---------- Layout ---------- */
const app = document.querySelector('#app')
app.innerHTML = `
  <header class="top">
    <div>
      <a class="back" href="./">← Trang chủ</a>
      <p class="eyebrow">Kế hoạch</p>
      <h1>Timeline sắp tới</h1>
      <p class="lead">Lên lịch các việc cần làm. Bấm vào một thanh để sửa, kéo xuống dưới để xem danh sách.</p>
    </div>
    <div class="today">Hôm nay<br><b>${dm(today)}/${today.getFullYear()}</b></div>
  </header>
  <main class="plan-page">
    <section class="plan-summary" id="summary"></section>
    <section class="card">
      <div class="card-h">
        <div class="filters" id="filters"></div>
        <div class="plan-tools">
          <label class="mini-check"><input type="checkbox" id="hide-done"> Ẩn việc xong</label>
          <div class="seg" id="range"></div>
          <button class="btn primary" id="add">+ Thêm việc</button>
        </div>
      </div>
      <div class="gantt-wrap" id="gantt"></div>
    </section>
    <section class="grid2">
      <div class="card"><div class="card-h"><h2>Tuần này</h2><span class="hint" id="week-range"></span></div><div id="week"></div></div>
      <div class="card"><div class="card-h"><h2>Tất cả công việc</h2><span class="hint" id="count"></span></div><div id="list"></div></div>
    </section>
    <p class="foot">Việc có nhãn "gợi ý" là mình thêm từ kế hoạch tài chính, xoá đi nếu không cần. Dữ liệu chỉ lưu trên trình duyệt này.
      <button class="linkish" id="reset">Khôi phục dữ liệu mẫu</button></p>
  </main>
  <dialog id="dlg" class="dlg"></dialog>`

/* ---------- Render ---------- */
function visibleTasks() {
  return tasks
    .filter((t) => (catFilter === 'all' || t.cat === catFilter) && !(hideDone && t.status === 'done'))
    .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end))
}

function render() {
  renderSummary()
  document.querySelector('#filters').innerHTML = [{ id: 'all', label: 'Tất cả' }, ...CATS].map((c) =>
    `<button class="lg ${c.id === catFilter ? 'on' : ''}" data-cat="${c.id}">${c.color ? `<i style="background:${c.color}"></i>` : ''}${c.label}</button>`).join('')
  document.querySelector('#range').innerHTML = RANGES.map((r) =>
    `<button class="${r.id === range ? 'on' : ''}" data-range="${r.id}">${r.label}</button>`).join('')
  renderGantt()
  renderWeek()
  renderList()
}

function renderSummary() {
  const open = tasks.filter((t) => t.status !== 'done')
  const doing = tasks.filter((t) => t.status === 'doing')
  const overdue = tasks.filter(isOverdue)
  const next = open.filter((t) => parse(t.start) >= today).sort((a, b) => a.start.localeCompare(b.start))[0]
  const offboard = diff(today, parse('2027-01-31'))
  document.querySelector('#summary').innerHTML = [
    ['Đang làm', doing.length, doing.map((t) => t.title).slice(0, 2).join(', ') || 'Chưa có việc nào'],
    ['Quá hạn', overdue.length, overdue.length ? overdue.map((t) => t.title).slice(0, 2).join(', ') : 'Không có', overdue.length ? 'bad' : ''],
    ['Việc tiếp theo', next ? dm(parse(next.start)) : '—', next ? next.title : 'Không có'],
    ['Đến ngày offboard', offboard > 0 ? `${offboard} ngày` : 'Đã qua', '31/01/2027', 'accent'],
  ].map(([t, v, s, cls = '']) => `<div class="kpi ${cls}"><span>${t}</span><b>${esc(v)}</b><small>${esc(s)}</small></div>`).join('')
}

function renderGantt() {
  const R = RANGES.find((r) => r.id === range) || RANGES[1]
  const start = monday
  const days = R.days
  const dw = R.dw
  const W = days * dw
  const x = (d) => diff(start, d) * dw
  const list = visibleTasks()

  // Month + week headers
  const months = []
  for (let d = new Date(start); diff(start, d) < days; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const from = Math.max(0, diff(start, d))
    const end = Math.min(days, diff(start, new Date(d.getFullYear(), d.getMonth() + 1, 1)))
    months.push(`<div class="g-month" style="left:${from * dw}px;width:${(end - from) * dw}px">Tháng ${d.getMonth() + 1}/${d.getFullYear()}</div>`)
  }
  const weeks = []
  for (let i = 0; i < days; i += 7) {
    weeks.push(`<div class="g-week" style="left:${i * dw}px;width:${7 * dw}px">${dw * 7 >= 40 ? dm(addDays(start, i)) : ''}</div>`)
  }
  const dayCells = dw >= 24 ? Array.from({ length: days }, (_, i) => {
    const d = addDays(start, i)
    const we = d.getDay() === 0 || d.getDay() === 6
    return `<div class="g-day ${we ? 'we' : ''}" style="left:${i * dw}px;width:${dw}px">${d.getDate()}</div>`
  }).join('') : ''

  const inRange = (d) => diff(start, d) >= 0 && diff(start, d) < days
  const miles = MILESTONES.filter((m) => inRange(parse(m.date))).map((m, i) =>
    `<div class="g-mile ${m.kind}" style="left:${x(parse(m.date)) + dw / 2}px;--i:${i}"><span>${esc(m.title)} · ${dm(parse(m.date))}</span></div>`).join('')

  const rows = list.map((t) => {
    const s = parse(t.start)
    const e = addDays(parse(t.end), 1)
    const left = Math.max(0, x(s))
    const right = Math.min(W, x(e))
    const c = catOf(t.cat)
    const visible = right > 0 && left < W
    const len = diff(s, e)
    return `<div class="g-row">
      <div class="g-label">
        <input type="checkbox" data-done="${t.id}" ${t.status === 'done' ? 'checked' : ''} title="Đánh dấu xong">
        <button class="g-title ${t.status}" data-edit="${t.id}" title="${esc(t.title)}">${esc(t.title)}</button>
      </div>
      <div class="g-track" style="width:${W}px">
        ${visible ? `<button class="g-bar ${t.status} ${isOverdue(t) ? 'overdue' : ''}" data-edit="${t.id}"
            style="left:${left}px;width:${Math.max(right - left, 6)}px;--c:${c.color}"
            title="${esc(t.title)} · ${dm(s)} → ${dm(parse(t.end))}${t.note ? ' · ' + esc(t.note) : ''}">
            <span>${right - left > 70 ? esc(t.title) : ''}</span>${right - left > 140 ? `<small>${len} ngày</small>` : ''}
          </button>`
        : `<span class="g-out">${parse(t.end) < start ? '← trước khoảng hiển thị' : 'sau khoảng hiển thị →'}</span>`}
      </div>
    </div>`
  }).join('')

  document.querySelector('#gantt').innerHTML = `
    <div class="gantt" style="--W:${W}px">
      <div class="g-head">
        <div class="g-label head">Công việc</div>
        <div class="g-scale" style="width:${W}px">
          <div class="g-months">${months.join('')}</div>
          <div class="g-weeks">${dw >= 24 ? dayCells : weeks.join('')}</div>
        </div>
      </div>
      <div class="g-body">
        <div class="g-overlay" style="width:${W}px">
          ${weeks.map((_, i) => `<div class="g-grid" style="left:${i * 7 * dw}px"></div>`).join('')}
          ${miles}
          ${inRange(today) ? `<div class="g-today" style="left:${x(today) + dw / 2}px"><span>Hôm nay</span></div>` : ''}
        </div>
        ${rows || '<div class="g-empty">Chưa có công việc nào. Bấm "+ Thêm việc" để bắt đầu.</div>'}
      </div>
    </div>`
  const wrap = document.querySelector('#gantt')
  if (!wrap.dataset.scrolled) { wrap.scrollLeft = Math.max(0, x(today) - 120); wrap.dataset.scrolled = '1' }
}

function taskLine(t) {
  const c = catOf(t.cat)
  const s = parse(t.start), e = parse(t.end)
  return `<div class="t-line ${t.status}">
    <input type="checkbox" data-done="${t.id}" ${t.status === 'done' ? 'checked' : ''}>
    <button class="t-main" data-edit="${t.id}">
      <b>${esc(t.title)}</b>
      <span class="t-meta">
        <i style="background:${c.color}"></i>${c.label}
        · ${dm(s)}${t.start !== t.end ? ` → ${dm(e)}` : ''}
        ${t.status === 'doing' ? '<em class="st-doing">Đang làm</em>' : ''}
        ${isOverdue(t) ? '<em class="st-over">Quá hạn</em>' : ''}
        ${t.suggested ? '<em class="st-sug">gợi ý</em>' : ''}
      </span>
      ${t.note ? `<small>${esc(t.note)}</small>` : ''}
    </button>
  </div>`
}

function renderWeek() {
  const end = addDays(monday, 6)
  document.querySelector('#week-range').textContent = `${dm(monday)} → ${dm(end)}`
  const list = tasks.filter((t) => parse(t.start) <= end && parse(t.end) >= monday || isOverdue(t))
    .sort((a, b) => a.end.localeCompare(b.end))
  document.querySelector('#week').innerHTML = list.map(taskLine).join('') || '<p class="muted">Tuần này không có việc nào.</p>'
}

function renderList() {
  const list = visibleTasks()
  const done = tasks.filter((t) => t.status === 'done').length
  document.querySelector('#count').textContent = `${done}/${tasks.length} xong`
  document.querySelector('#list').innerHTML = list.map(taskLine).join('') || '<p class="muted">Trống.</p>'
}

/* ---------- Edit dialog ---------- */
const dlg = document.querySelector('#dlg')
function openEditor(id) {
  const t = tasks.find((x) => x.id === id) || {
    id: `u${Date.now()}`, title: '', start: iso(today), end: iso(addDays(today, 6)), cat: 'job', status: 'todo', note: '', isNew: true,
  }
  dlg.innerHTML = `
    <form method="dialog" class="dlg-form">
      <div class="dlg-h"><h2>${t.isNew ? 'Thêm việc' : 'Sửa việc'}</h2><button type="button" class="icon-btn" data-x>✕</button></div>
      <label>Tên công việc<input name="title" required value="${esc(t.title)}" placeholder="vd: Sửa CV"></label>
      <div class="dlg-2">
        <label>Bắt đầu<input type="date" name="start" required value="${t.start}"></label>
        <label>Kết thúc<input type="date" name="end" required value="${t.end}"></label>
      </div>
      <div class="dlg-2">
        <label>Nhóm<select name="cat">${CATS.map((c) => `<option value="${c.id}" ${c.id === t.cat ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
        <label>Trạng thái<select name="status">${STATUSES.map((s) => `<option value="${s.id}" ${s.id === t.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
      </div>
      <label>Ghi chú<textarea name="note" rows="3">${esc(t.note)}</textarea></label>
      <p class="dlg-err" hidden></p>
      <div class="dlg-actions">
        ${t.isNew ? '' : '<button type="button" class="btn danger" data-del>Xoá</button>'}
        <span></span>
        <button type="button" class="btn ghost" data-x>Huỷ</button>
        <button type="submit" class="btn primary">Lưu</button>
      </div>
    </form>`
  const form = dlg.querySelector('form')
  form.addEventListener('submit', (e) => {
    const f = Object.fromEntries(new FormData(form))
    if (f.end < f.start) {
      e.preventDefault()
      const err = form.querySelector('.dlg-err'); err.textContent = 'Ngày kết thúc phải sau ngày bắt đầu.'; err.hidden = false
      return
    }
    const data = { id: t.id, title: f.title.trim(), start: f.start, end: f.end, cat: f.cat, status: f.status, note: f.note.trim() }
    const i = tasks.findIndex((x) => x.id === t.id)
    if (i >= 0) tasks[i] = { ...tasks[i], ...data, suggested: tasks[i].suggested }
    else tasks.push(data)
    persist(); render()
  })
  form.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => dlg.close()))
  form.querySelector('[data-del]')?.addEventListener('click', () => {
    if (!confirm(`Xoá "${t.title}"?`)) return
    tasks = tasks.filter((x) => x.id !== t.id)
    persist(); render(); dlg.close()
  })
  dlg.showModal()
  form.querySelector('[name=title]').focus()
}
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })

/* ---------- Events ---------- */
app.addEventListener('click', (e) => {
  const ed = e.target.closest('[data-edit]')
  if (ed) { openEditor(ed.dataset.edit); return }
  const cat = e.target.closest('[data-cat]')
  if (cat) { catFilter = cat.dataset.cat; render(); return }
  const r = e.target.closest('[data-range]')
  if (r) {
    range = +r.dataset.range
    try { localStorage.setItem(LS_RANGE, range) } catch { /* ignore */ }
    delete document.querySelector('#gantt').dataset.scrolled
    render(); return
  }
  if (e.target.id === 'add') openEditor(null)
  if (e.target.id === 'reset' && confirm('Xoá mọi thay đổi và khôi phục dữ liệu mẫu?')) {
    tasks = structuredClone(SEED_TASKS); persist(); render()
  }
})
app.addEventListener('change', (e) => {
  if (e.target.dataset.done) {
    const t = tasks.find((x) => x.id === e.target.dataset.done)
    t.status = e.target.checked ? 'done' : 'todo'
    persist(); render()
  }
  if (e.target.id === 'hide-done') { hideDone = e.target.checked; render() }
})

render()
