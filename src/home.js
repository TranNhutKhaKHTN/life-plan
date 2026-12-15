import './style.css'
import './pages.css'
import { DEFAULTS, simulate, runway, fmt } from './model.js'
import { IDEAS } from './ideas-data.js'
import { SEED_TASKS } from './plan-data.js'
import { PHASES } from './channel-data.js'
import { TASKS as PR_TASKS } from './priority-data.js'

const params = (() => {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('lifeplan.params.v1')) } } catch { return { ...DEFAULTS } }
})()
const rw = runway(params)
const bRows = simulate('B', params)
const built = IDEAS.filter((i) => i.stage === 'built').length
const tasks = (() => { try { return JSON.parse(localStorage.getItem('lifeplan.tasks.v1')) || SEED_TASKS } catch { return SEED_TASKS } })()
const todayIso = new Date().toLocaleDateString('sv-SE')
const openTasks = tasks.filter((t) => t.status !== 'done')
const nextTask = [...openTasks].sort((a, b) => a.start.localeCompare(b.start)).find((t) => t.end >= todayIso)

const CH_PHASE = PHASES.find((p) => todayIso >= p.from && todayIso <= p.to)
const CH_LAST = (() => { try { return (JSON.parse(localStorage.getItem('lifeplan.channel.log.v1')) || []).sort((a, b) => b.month.localeCompare(a.month))[0] } catch { return null } })()

const PR_TOTAL = PR_TASKS.reduce((n, t) => n + t.steps.length, 0)
const PR_DONE = (() => { try { return Object.values(JSON.parse(localStorage.getItem('lifeplan.priority.checks.v1')) || {}).filter(Boolean).length } catch { return 0 } })()
const PR_NEXT = [...PR_TASKS].filter((t) => t.due && t.due >= todayIso).sort((a, b) => a.due.localeCompare(b.due))[0]

const CARDS = [
  {
    href: './priority.html', icon: '🎯', color: 'var(--s-e)',
    title: 'Ưu tiên tháng 12',
    desc: 'Ma trận gấp / quan trọng cho migrate data, CV, tìm trọ, video và extension.',
    stats: [
      ['Đã xong', `${PR_DONE}/${PR_TOTAL} bước`],
      ['Hạn gần nhất', PR_NEXT ? `${PR_NEXT.title} (${PR_NEXT.dueLabel})` : '—'],
    ],
  },
  {
    href: './plan.html', icon: '🗓️', color: 'var(--s-b)',
    title: 'Timeline sắp tới',
    desc: 'Lịch các việc cần làm: sửa CV, hoàn thiện workflow, apply, phỏng vấn…',
    stats: [
      ['Việc chưa xong', `${openTasks.length}`],
      ['Việc tiếp theo', nextTask ? nextTask.title : '—'],
    ],
  },
  {
    href: './finance.html', icon: '💰', color: 'var(--s-a)',
    title: 'Tài chính cá nhân',
    desc: 'Dòng tiền theo 5 kịch bản sau khi offboard, timeline và checklist từng giai đoạn.',
    stats: [
      ['Runway', rw.months === Infinity ? '∞' : `${rw.months} tháng`],
      ['Kịch bản B, cuối kỳ', fmt(bRows[bRows.length - 1].balance, 0)],
    ],
  },
  {
    href: './ideas.html', icon: '🚀', color: 'var(--s-d)',
    title: 'Ý tưởng & dự án startup',
    desc: 'Các ý tưởng đang suy nghĩ và dự án đang build, xếp theo giai đoạn.',
    stats: [
      ['Ý tưởng', `${IDEAS.length}`],
      ['Đã build', `${built}`],
    ],
  },
  {
    href: './channel.html', icon: '📺', color: 'var(--s-c)',
    title: 'Kênh 1 tỷ/năm',
    desc: 'Lộ trình 5 giai đoạn xây 2 kênh tới 83 tr/tháng, cổng KPI và nhật ký số liệu.',
    stats: [
      ['Giai đoạn', CH_PHASE ? `GĐ${CH_PHASE.no} · ${CH_PHASE.title}` : '—'],
      ['Doanh thu tháng gần nhất', CH_LAST ? `${CH_LAST.revenue || 0} tr` : '—'],
    ],
  },
  { icon: '🎯', title: 'Tìm việc', desc: 'Pipeline ứng tuyển, phỏng vấn và offer.', soon: true },
  { icon: '📚', title: 'Học tập & kỹ năng', desc: 'Lộ trình học, khoá học, sách đang đọc.', soon: true },
  { icon: '🏡', title: 'Gia đình', desc: 'Kế hoạch chung của hai vợ chồng, lịch học của vợ.', soon: true },
  { icon: '🏁', title: 'Mục tiêu 2027', desc: 'Mục tiêu năm và review theo quý.', soon: true },
]

document.querySelector('#app').innerHTML = `
  <header class="top">
    <div>
      <p class="eyebrow">Life Plan</p>
      <h1>Kế hoạch của tôi</h1>
      <p class="lead">Mọi thứ cần theo dõi trong giai đoạn chuyển việc, ở một chỗ.</p>
    </div>
    <div class="today">Hôm nay<br><b>27/11/2026</b></div>
  </header>
  <main class="home">
    <div class="home-grid">
      ${CARDS.map((c) => {
        const tag = c.soon ? 'div' : 'a'
        return `<${tag} class="home-card ${c.soon ? 'soon' : ''}" ${c.href ? `href="${c.href}"` : ''} style="--c:${c.color || 'var(--muted)'}">
          <div class="hc-top"><span class="hc-icon">${c.icon}</span>${c.soon ? '<span class="hc-soon">Sắp có</span>' : '<span class="hc-arrow">→</span>'}</div>
          <h2>${c.title}</h2>
          <p>${c.desc}</p>
          ${c.stats ? `<div class="hc-stats">${c.stats.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>` : ''}
        </${tag}>`
      }).join('')}
    </div>
  </main>`
