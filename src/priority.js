import './style.css'
import './pages.css'
import { QUADRANTS, TASKS, WEEKS, DAILY } from './priority-data.js'

const LS_PRIORITY = 'lifeplan.priority.checks.v1'
const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const dmy = (s) => s.split('-').reverse().join('/')

const todayIso = new Date().toLocaleDateString('sv-SE')
const daysLeft = (iso) => Math.ceil((new Date(iso) - new Date(todayIso)) / 86400000)
const checks = load(LS_PRIORITY, {})
const totalSteps = TASKS.reduce((n, t) => n + t.steps.length, 0)

const taskHtml = (t) => {
  const done = t.steps.filter((_, i) => checks[`${t.id}.${i}`]).length
  const left = t.due ? daysLeft(t.due) : null
  const hot = left != null && left <= 14
  return `<div class="pr-task ${done === t.steps.length ? 'done' : ''}">
    <div class="pr-task-top">
      <b>${esc(t.title)}</b>
      <span class="pr-due ${hot ? 'hot' : ''}">${esc(t.dueLabel)}${left != null && left >= 0 && hot ? ` · còn ${left} ngày` : ''}</span>
    </div>
    <p>${esc(t.why)}</p>
    <ul class="pr-steps">${t.steps.map((s, i) => {
      const key = `${t.id}.${i}`
      return `<li><label><input type="checkbox" data-key="${key}" ${checks[key] ? 'checked' : ''}><span>${esc(s)}</span></label></li>`
    }).join('')}</ul>
    <small class="pr-count">${done}/${t.steps.length} bước</small>
  </div>`
}

const render = () => {
  const done = Object.values(checks).filter(Boolean).length
  document.querySelector('#app').innerHTML = `
  <header class="top">
    <div>
      <a class="back" href="./">← Trang chủ</a>
      <p class="eyebrow">Ma trận Eisenhower</p>
      <h1>Ưu tiên tháng 12</h1>
      <p class="lead">5 việc, 4 ô. Làm ô đỏ trước, giữ lịch cho ô xanh, tạm gác ô xám.</p>
    </div>
    <div class="today">Đã xong<br><b>${done}/${totalSteps} bước</b></div>
  </header>
  <main class="plan-page pr-page">
    <section class="card">
      <div class="card-h"><h2>Lịch 2 tuần tới</h2><span class="hint">hôm nay ${dmy(todayIso)}</span></div>
      <div class="pr-weeks">${WEEKS.map((w) => `
        <div class="pr-week ${todayIso >= w.from && todayIso <= w.to ? 'now' : ''}">
          <small>${esc(w.label)}</small><b>${esc(w.title)}</b>
          <ul>${w.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>
    </section>

    <section class="pr-matrix">
      <div></div><div class="pr-axis">Gấp</div><div class="pr-axis">Không gấp</div>
      ${[['Quan trọng', 'q1', 'q2'], ['Không quan trọng', 'q3', 'q4']].map(([label, ...ids]) => `
        <div class="pr-axis v">${label}</div>
        ${ids.map((id) => {
          const q = QUADRANTS.find((x) => x.id === id)
          const tasks = TASKS.filter((t) => t.q === id)
          return `<div class="card pr-q" style="--c:${q.color}">
            <div class="pr-q-h"><h2>${esc(q.title)}</h2><span class="pr-tag">${esc(q.tag)}</span></div>
            <p class="hint">${esc(q.hint)}</p>
            ${tasks.length ? tasks.map(taskHtml).join('') : `<div class="pr-empty">${esc(q.empty)}</div>`}
          </div>`
        }).join('')}`).join('')}
    </section>

    <section class="card">
      <div class="card-h"><h2>Quy tắc mỗi ngày</h2></div>
      <ol class="pr-daily">${DAILY.map((d) => `<li>${esc(d)}</li>`).join('')}</ol>
    </section>
  </main>`
}

document.addEventListener('change', (e) => {
  const key = e.target.dataset?.key
  if (!key) return
  checks[key] = e.target.checked
  save(LS_PRIORITY, checks)
  render()
})

render()
