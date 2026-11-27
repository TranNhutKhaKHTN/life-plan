import './style.css'
import './pages.css'
import { IDEAS, STAGES } from './ideas-data.js'

const LS = 'lifeplan.ideas.v1'
const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {} } catch { return {} } }
const save = () => { try { localStorage.setItem(LS, JSON.stringify(store)) } catch { /* ignore */ } }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// store[id] = { stage?, note?, done?: {idx: bool} }
const store = load()
let selected = new URLSearchParams(location.hash.slice(1)).get('id') || IDEAS[0].id
let tagFilter = 'all'

const get = (id) => (store[id] ||= {})
const stageOf = (idea) => store[idea.id]?.stage || idea.stage
const TAGS = [...new Set(IDEAS.map((i) => i.tag))]

const app = document.querySelector('#app')
app.innerHTML = `
  <header class="top">
    <div>
      <a class="back" href="./">← Trang chủ</a>
      <p class="eyebrow">Startup</p>
      <h1>Ý tưởng & dự án</h1>
      <p class="lead">Những gì đang nghĩ và đang build, xếp theo giai đoạn. Bấm vào một thẻ để xem chi tiết, đổi giai đoạn và ghi chú.</p>
    </div>
    <div class="today" id="counts"></div>
  </header>
  <main class="ideas-page">
    <div class="filters" id="filters"></div>
    <div class="ideas-layout">
      <section class="board" id="board"></section>
      <aside class="card idea-detail" id="detail"></aside>
    </div>
  </main>`

function render() {
  const counts = Object.fromEntries(STAGES.map((s) => [s.id, IDEAS.filter((i) => stageOf(i) === s.id).length]))
  document.querySelector('#counts').innerHTML = `${IDEAS.length} ý tưởng<br><b>${counts.built} đã build · ${counts.building} đang build</b>`

  document.querySelector('#filters').innerHTML = ['all', ...TAGS].map((t) =>
    `<button class="lg ${t === tagFilter ? 'on' : ''}" data-tag="${esc(t)}">${t === 'all' ? 'Tất cả' : esc(t)}</button>`).join('')

  const visible = IDEAS.filter((i) => tagFilter === 'all' || i.tag === tagFilter)
  document.querySelector('#board').innerHTML = STAGES.map((s) => {
    const items = visible.filter((i) => stageOf(i) === s.id)
    return `<div class="col st-${s.id}">
      <div class="col-h"><b>${s.label}</b><span>${items.length}</span></div>
      <small class="col-hint">${s.hint}</small>
      ${items.map((i) => {
        const st = store[i.id] || {}
        const done = Object.values(st.done || {}).filter(Boolean).length
        return `<button class="idea ${i.id === selected ? 'selected' : ''}" data-id="${i.id}">
          <span class="idea-no">#${i.no}</span>
          <b>${esc(i.title)}</b>
          <span class="idea-meta">${(i.badges || []).map((b) => `<span class="badge-hot">${esc(b)}</span>`).join('')}<span class="tag">${esc(i.tag)}</span>${done ? `<span>✓ ${done}/${i.next.length}</span>` : ''}${st.note ? '<span>📝</span>' : ''}</span>
        </button>`
      }).join('') || '<div class="empty">Trống</div>'}
    </div>`
  }).join('')

  renderDetail()
}

let modalOpen = false

function detailHTML(i, full) {
  const st = get(i.id)
  const stage = stageOf(i)
  const idx = IDEAS.indexOf(i)
  const head = `
    <div class="idea-detail-h">
      <div class="idh-row">
        <span class="idea-no">#${i.no} · ${esc(i.tag)}</span>
        ${(i.badges || []).map((b) => `<span class="badge-hot">${esc(b)}</span>`).join('')}
        <span class="idh-actions">
          ${full ? `
            <button class="icon-btn" data-nav="-1" title="Dự án trước (←)" ${idx === 0 ? 'disabled' : ''}>‹</button>
            <button class="icon-btn" data-nav="1" title="Dự án sau (→)" ${idx === IDEAS.length - 1 ? 'disabled' : ''}>›</button>
            <button class="icon-btn" data-close title="Đóng (Esc)">✕</button>`
          : `<button class="icon-btn" data-expand title="Xem toàn màn hình" aria-label="Xem toàn màn hình">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            </button>`}
        </span>
      </div>
      <h2>${esc(i.title)}</h2>
    </div>`
  const stagePick = `<div class="stage-pick">${STAGES.map((s) => `<button class="st st-${s.id} ${s.id === stage ? 'on' : ''}" data-stage="${s.id}">${s.label}</button>`).join('')}</div>`
  const about = `
    <p class="summary">${esc(i.summary)}</p>
    ${i.problem ? `<div class="problem"><b>Vấn đề</b><p>${esc(i.problem)}</p></div>` : ''}
    ${i.metric ? `<div class="metric"><b>${esc(i.metric[0])}</b><span>${esc(i.metric[1])}</span></div>` : ''}
    ${i.flow ? `<h3>Quy trình</h3><ol class="flow-steps">${i.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : ''}
    ${i.features ? `<h3>Tính năng nổi bật</h3><div class="features">${i.features.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>` : ''}
    ${i.pricing ? `<h3>Mô hình doanh thu</h3><div class="pricing">${i.pricing.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>` : ''}
    ${i.risks ? `<h3>Rủi ro cần xử lý</h3><div class="risks">${i.risks.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>` : ''}
    ${i.scores ? `<h3>Đánh giá</h3><div class="scores">${i.scores.map(([l, n, t, bad]) => `<div class="score ${bad ? 'bad' : ''}"><span>${esc(l)}</span><span class="dots">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span><b>${esc(t)}</b></div>`).join('')}</div>` : ''}
    ${i.verdict ? `<div class="verdict"><b>Khuyến nghị</b><p>${esc(i.verdict)}</p></div>` : ''}
    <dl class="kv">
      <div><dt>Khách hàng tiềm năng</dt><dd>${esc(i.who)}</dd></div>
      ${i.revenue && !i.pricing ? `<div><dt>Mô hình doanh thu</dt><dd>${esc(i.revenue)}</dd></div>` : ''}
      ${i.folder ? `<div><dt>Thư mục code</dt><dd><code>startup/${esc(i.folder)}</code></dd></div>` : ''}
    </dl>`
  const work = `
    <h3>Bước tiếp theo (gợi ý)</h3>
    ${i.next.map((n, k) => `<label class="check ${st.done?.[k] ? 'done' : ''}"><input type="checkbox" data-step="${k}" ${st.done?.[k] ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}
    <h3>Ghi chú của tôi</h3>
    <textarea data-note rows="${full ? 10 : 5}" placeholder="Suy nghĩ, link, số liệu, người cần gặp…">${esc(st.note || '')}</textarea>
    ${store[i.id]?.stage && store[i.id].stage !== i.stage ? '<button class="btn ghost" data-reset-stage>Trả về giai đoạn gốc</button>' : ''}`
  return full
    ? `${head}${stagePick}<div class="modal-cols"><div>${about}</div><div>${work}</div></div>`
    : `${head}${stagePick}${about}${work}`
}

function renderDetail() {
  const i = IDEAS.find((x) => x.id === selected)
  document.querySelector('#detail').innerHTML = detailHTML(i, false)
  let modal = document.querySelector('#modal')
  if (modalOpen) {
    if (!modal) {
      app.insertAdjacentHTML('beforeend', '<div class="modal-backdrop" id="modal" role="dialog" aria-modal="true"><div class="modal card idea-detail"></div></div>')
      modal = document.querySelector('#modal')
      document.body.style.overflow = 'hidden'
    }
    const box = modal.querySelector('.modal')
    box.className = `modal card idea-detail st-${stageOf(i)}`
    box.innerHTML = detailHTML(i, true)
  } else if (modal) {
    modal.remove()
    document.body.style.overflow = ''
  }
}

function openModal(open) { modalOpen = open; render() }
function go(delta) {
  const k = IDEAS.findIndex((x) => x.id === selected) + delta
  if (k < 0 || k >= IDEAS.length) return
  selected = IDEAS[k].id
  history.replaceState(null, '', `#id=${selected}`)
  render()
}

app.addEventListener('click', (e) => {
  if (e.target.id === 'modal') { openModal(false); return }
  if (e.target.closest('[data-expand]')) { openModal(true); return }
  if (e.target.closest('[data-close]')) { openModal(false); return }
  const nav = e.target.closest('[data-nav]')
  if (nav) { go(+nav.dataset.nav); return }
  const tag = e.target.closest('[data-tag]')
  if (tag) { tagFilter = tag.dataset.tag; render(); return }
  const card = e.target.closest('.idea[data-id]')
  if (card) {
    selected = card.dataset.id
    history.replaceState(null, '', `#id=${selected}`)
    render()
    if (window.innerWidth < 1100) document.querySelector('#detail').scrollIntoView({ behavior: 'smooth' })
    return
  }
  const stage = e.target.closest('[data-stage]')
  if (stage) { get(selected).stage = stage.dataset.stage; save(); render(); return }
  if (e.target.closest('[data-reset-stage]')) { delete get(selected).stage; save(); render() }
})

document.addEventListener('keydown', (e) => {
  if (!modalOpen || e.target.matches('textarea, input')) return
  if (e.key === 'Escape') openModal(false)
  else if (e.key === 'ArrowLeft') go(-1)
  else if (e.key === 'ArrowRight') go(1)
})

app.addEventListener('change', (e) => {
  if (e.target.dataset.step != null) {
    const st = get(selected)
    st.done = { ...st.done, [e.target.dataset.step]: e.target.checked }
    save(); render()
  }
})

app.addEventListener('input', (e) => {
  if (e.target.matches('[data-note]')) {
    get(selected).note = e.target.value
    save()
    document.querySelectorAll('[data-note]').forEach((t) => { if (t !== e.target) t.value = e.target.value })
    const card = document.querySelector(`.idea[data-id="${selected}"] .idea-meta`)
    if (card && !card.textContent.includes('📝') && e.target.value) card.insertAdjacentHTML('beforeend', '<span>📝</span>')
  }
})

render()
