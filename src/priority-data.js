// Ma trận Eisenhower cho các việc tháng 12/2026.
// q: 'q1' gấp + quan trọng · 'q2' quan trọng, không gấp · 'q3' gấp, không quan trọng · 'q4' không gấp, không quan trọng

export const QUADRANTS = [
  { id: 'q1', title: 'Làm ngay', tag: 'Gấp · Quan trọng', color: 'var(--s-e)', hint: 'Dành phần lớn thời gian và sức lực cho ô này.' },
  { id: 'q2', title: 'Lên lịch', tag: 'Không gấp · Quan trọng', color: 'var(--s-a)', hint: 'Quyết định tương lai. Giữ một khung giờ cố định, đừng để ô đỏ nuốt hết.' },
  { id: 'q3', title: 'Giao bớt', tag: 'Gấp · Không quan trọng', color: 'var(--s-c)', hint: 'Phần việc phải làm sớm nhưng không cần chính bạn làm.',
    empty: 'Chưa có việc nào trong 5 việc thuộc ô này. Phần vặt của việc tìm trọ có thể đẩy sang đây: nhờ bạn bè/môi giới lọc tin, thuê dịch vụ chuyển đồ.' },
  { id: 'q4', title: 'Tạm gác', tag: 'Không gấp · Không quan trọng', color: 'var(--k-current)', hint: 'Đóng băng tới đầu tháng 1. Chỉ ghi ý tưởng, chưa code.' },
]

export const TASKS = [
  {
    id: 'migrate', q: 'q1', title: 'Migrate data chứng nhận mới', due: '2026-12-25', dueLabel: 'trước 25/12',
    why: 'Deadline gần nhất, đang lấy lương ở đây. Làm xong gọn cũng để lại ấn tượng tốt trước khi nghỉ.',
    steps: [
      'Chốt phạm vi + mapping field cũ → mới',
      'Viết script migrate, chạy thử trên staging',
      'Kiểm tra số lượng, đối soát dữ liệu',
      'Chạy production + báo cáo',
    ],
  },
  {
    id: 'cv', q: 'q1', title: 'Update CV, tìm việc', due: '2027-01-31', dueLabel: 'có việc trong T1',
    why: 'Tuyển dụng mất 2–4 tuần, nên phải nộp ngay tuần này mới kịp tháng sau.',
    steps: [
      'Sửa CV: thêm dự án game, migrate, extension MVP',
      'Cập nhật LinkedIn / TopCV / ITviec',
      'Nộp 5 chỗ đầu trước 20/12',
      'Mỗi ngày nộp 2–3 chỗ, nhắn người quen giới thiệu',
    ],
  },
  {
    id: 'tro', q: 'q1', title: 'Tìm trọ', due: '2026-12-31', dueLabel: 'trước 31/12',
    why: 'Hết hạn cuối tháng. Mỗi ngày chỉ cần 20 phút lọc tin, dồn đi xem vào cuối tuần.',
    steps: [
      'Chốt ngân sách + khu vực (gần chỗ làm mới?)',
      'Lọc tin, lưu 5–8 phòng',
      'Đi xem cuối tuần 20/12 và 27/12',
      'Đặt cọc, lên lịch chuyển đồ',
    ],
  },
  {
    id: 'video', q: 'q2', title: 'Video cho người quen', dueLabel: '3 buổi/tuần',
    why: 'Đây là phép thử cho hướng làm video và quản lý kênh. Kết quả tốt còn là portfolio để đưa vào CV.',
    steps: [
      'Thống nhất mục tiêu, tần suất đăng với người quen',
      'Làm 3 video đầu bằng quy trình sẵn có',
      'Ghi số liệu view, giữ chân sau 2 tuần',
      'Đánh giá: có nên đi tiếp hướng này?',
    ],
  },
  {
    id: 'game', q: 'q2', title: 'Task game mới (cty)', dueLabel: 'sau migrate',
    why: 'Chưa có deadline. Giữ tiến độ vừa đủ, dồn sức sau khi migrate xong.',
    steps: [
      'Hỏi lead mốc thời gian mong muốn',
      'Mỗi ngày 1–2 tiếng đến 25/12, sau đó full',
      'Viết tài liệu bàn giao nếu nghỉ việc',
    ],
  },
  {
    id: 'ext', q: 'q4', title: 'Tối ưu extension kiếm cà phê', dueLabel: 'từ 01/2027',
    why: 'MVP đã chạy, có trễ vài tuần cũng không mất gì. Giờ chỉ việc ghi lại để đưa vào CV.',
    steps: [
      'Ghi danh sách điểm cần tối ưu vào 1 file',
      'Đưa MVP vào CV như dự án cá nhân',
      'Tháng 1: làm 1 cải tiến có tác động lớn nhất',
    ],
  },
]

export const WEEKS = [
  { from: '2026-12-15', to: '2026-12-20', label: '15–20/12', title: 'Dọn đường', items: ['Bắt đầu migrate data', 'Sửa xong CV, nộp 5 chỗ đầu', 'Lọc tin trọ, hẹn xem'] },
  { from: '2026-12-21', to: '2026-12-27', label: '21–27/12', title: 'Chốt deadline cty', items: ['Xong migrate (trước 25/12)', 'Đi xem trọ cuối tuần', 'Phỏng vấn nếu có'] },
  { from: '2026-12-28', to: '2026-12-31', label: '28–31/12', title: 'Chuyển nhà', items: ['Chốt cọc trọ', 'Dọn đồ', 'Nộp thêm CV'] },
  { from: '2027-01-01', to: '2027-01-31', label: 'Tháng 1/2027', title: 'Việc mới', items: ['Nhận offer', 'Tiếp video, extension'] },
]

export const DAILY = [
  'Giờ làm ở cty: ưu tiên migrate đến khi xong, task game xếp sau.',
  'Tối: 30–45 phút cho CV/nộp đơn, 20 phút lọc tin trọ.',
  'Thứ 2, 4, 6: 1 buổi làm video cho người quen. Cuối tuần: đi xem trọ.',
  'Nảy ra ý tưởng extension thì ghi lại, chưa mở code.',
]
