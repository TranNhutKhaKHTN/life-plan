export const CATS = [
  { id: 'job', label: 'Tìm việc', color: 'var(--s-b)' },
  { id: 'startup', label: 'Startup', color: 'var(--s-d)' },
  { id: 'personal', label: 'Cá nhân', color: 'var(--s-a)' },
  { id: 'family', label: 'Gia đình', color: 'var(--s-c)' },
]

export const STATUSES = [
  { id: 'todo', label: 'Chưa làm' },
  { id: 'doing', label: 'Đang làm' },
  { id: 'done', label: 'Xong' },
]

// Mốc cố định lấy từ kế hoạch tài chính
export const MILESTONES = [
  { date: '2027-01-31', title: 'Offboard', kind: 'mile' },
  { date: '2027-02-01', title: 'Học phí', kind: 'money' },
  { date: '2027-03-31', title: 'Hạn tìm việc FE', kind: 'warn' },
  { date: '2027-06-30', title: 'Cổng kênh: 10k follower', kind: 'mile' },
  { date: '2027-12-31', title: 'Cổng kênh: 50k + doanh thu đầu', kind: 'mile' },
]

export const SEED_TASKS = [
  { id: 't1', title: 'Sửa CV', start: '2026-11-28', end: '2026-11-29', cat: 'job', status: 'todo', note: 'Cuối tuần này' },
  { id: 't2', title: 'Hoàn thiện hoàn toàn workflow', start: '2026-11-30', end: '2026-12-13', cat: 'startup', status: 'todo', note: '' },
  { id: 't3', title: 'Apply CV', start: '2026-12-14', end: '2026-12-31', cat: 'job', status: 'todo', note: 'Bắt đầu từ giữa tháng 12' },
  { id: 's1', title: 'Phỏng vấn', start: '2026-12-21', end: '2027-01-31', cat: 'job', status: 'todo', note: '', suggested: true },
  { id: 's2', title: 'Thu số liệu Company Brain làm case study', start: '2026-12-01', end: '2027-01-24', cat: 'startup', status: 'todo', note: 'Trước khi rời công ty', suggested: true },
  { id: 's3', title: 'Xác nhận đền bù bằng văn bản', start: '2026-12-01', end: '2026-12-12', cat: 'personal', status: 'todo', note: 'Số tiền, GROSS/NET, ngày chi trả, ngày chốt sổ BHXH', suggested: true },
  { id: 's4', title: 'Đăng ký trợ cấp thất nghiệp', start: '2027-02-01', end: '2027-02-28', cat: 'personal', status: 'todo', note: 'Nếu chưa có việc mới', suggested: true },
]
