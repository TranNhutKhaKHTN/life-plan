// Kế hoạch xây kênh tới 1 tỷ đồng/năm. Đơn vị tiền: triệu VND.
// Số liệu RPM, giá booking là ước tính cho khán giả VN (12/2026), cần đối chiếu số thật của kênh.

export const GOAL = { yearly: 1000, monthly: 83, by: '12/2028' }

// Trọng tâm: gom 10 series đang rải về 2 kênh
export const FOCUS = [
  {
    name: 'Tiền trong túi bạn', role: 'Kênh kiếm tiền chính', color: 'var(--s-a)',
    why: 'Ngách tài chính đời thường: RPM cao nhất, nhiều nhãn hàng (ngân hàng, ví, app đầu tư, bảo hiểm) sẵn sàng booking. Đã có 38 video và quy trình Remotion.',
    money: 'Quảng cáo YouTube video dài + booking',
    merge: 'Gộp vào: Kinh tế, Vùng kinh tế VN, Thành phố TQ, Vì sao',
  },
  {
    name: 'Xây kênh từ số 0', role: 'Phễu bán sản phẩm', color: 'var(--s-d)',
    why: 'Người xem chính là người muốn làm kênh, tức khách hàng của khoá học và các tool creator đang build (music-wave, video-dly). Bản thân hành trình 1 tỷ là nội dung.',
    money: 'Khoá học, template, tool trả phí',
    merge: 'Nhân vật Minh, 18 tập đã có',
  },
]
export const PAUSE = 'Tạm dừng (giữ video cũ, không làm mới): Tâm linh, Truyện tâm linh, Đế chế. Chỉ mở lại khi 2 kênh chính qua cổng GĐ2.'

// Cơ cấu doanh thu mục tiêu khi đạt 83 tr/tháng
export const MIX = [
  { id: 'ads', label: 'Quảng cáo YouTube video dài', value: 25, color: 'var(--s-b)',
    how: '~1 triệu view video dài/tháng × RPM ~1 USD (≈ 26.000đ/1.000 view)' },
  { id: 'brand', label: 'Booking nhãn hàng', value: 33, color: 'var(--s-c)',
    how: '~1 hợp đồng 30–40 tr/tháng, cần ~300k người theo dõi thật trong ngách tài chính' },
  { id: 'product', label: 'Sản phẩm riêng', value: 25, color: 'var(--s-d)',
    how: 'Khoá 1,5 tr × ~17 người/tháng, từ danh sách 15k người với tỷ lệ mua ~1–2%/đợt mở bán' },
]

// Vì sao không thể chỉ dựa vào view video ngắn
export const REALITY = [
  ['YouTube Shorts', '0,02–0,08 USD', '500 tr – 2 tỷ view/năm', 'Gần như không thể'],
  ['Facebook Reels', '0,1–0,4 USD', '100–400 tr view/năm', 'Rất khó, chính sách hay đổi'],
  ['TikTok', 'Chưa trả theo view ở VN', '—', 'Chỉ affiliate + booking'],
  ['YouTube video dài (tài chính)', '1–2 USD', '20–40 tr view/năm', 'Khả thi ở 200–500k sub'],
]

// Các giai đoạn. gate = KPI phải đạt trước khi sang giai đoạn sau.
export const PHASES = [
  {
    id: 'g0', no: 0, title: 'Sửa giữ chân', from: '2026-12-09', to: '2027-01-31', hours: '6 giờ/tuần',
    context: 'Đang tìm việc FE, ưu tiên phỏng vấn. Kênh chỉ chạy nền.',
    goal: 'Video giữ được người xem. Chưa cần tăng follower.',
    gate: [
      ['Giữ chân 3 giây', '≥ 50%', 'hiện 20–30%'],
      ['% thời lượng xem TB', '≥ 60%', ''],
      ['Video đã đăng (2 kênh)', '≥ 24', '3 video/tuần'],
    ],
    tasks: [
      'Chốt 2 kênh trọng tâm, ghi danh sách series tạm dừng',
      'Áp khuôn ngắn TamTrenMuoi cho mọi video mới: frame 0 = cảnh hook đầy đủ, chữ to, ≤ 30 giây',
      'Mỗi video viết 3 hook, chọn 1. Không mở bằng "Vì sao"',
      'Đăng 3 video/tuần (2 Tiền trong túi bạn + 1 Xây kênh), cùng lúc lên FB Reels, YouTube Shorts, TikTok',
      'Lập bảng số liệu mỗi video: giữ chân 3s, % xem, share, follow mới',
      'Mỗi Chủ nhật: xem 3 video tệ nhất, ghi 1 bài học vào ghi chú',
      'Đổi ảnh bìa, tên, mô tả kênh cho thống nhất 2 thương hiệu',
    ],
  },
  {
    id: 'g1', no: 1, title: 'Tìm công thức', from: '2027-02-01', to: '2027-06-30', hours: '10–15 giờ/tuần',
    context: 'Có việc mới hoặc đang Plan B. Kênh là dự án phụ cố định.',
    goal: 'Tìm ra định dạng lặp lại được ra view. Bắt đầu thu người xem về chỗ mình sở hữu.',
    gate: [
      ['Follower kênh chính (tổng nền tảng)', '≥ 10.000', ''],
      ['Video ≥ 100k view', '≥ 3', ''],
      ['Danh sách riêng (Zalo/email)', '≥ 500', ''],
      ['Video dài YouTube đã đăng', '≥ 6', ''],
    ],
    tasks: [
      'Nhân bản 3 dạng video có view tốt nhất GĐ0 thành chuỗi 10 tập',
      'Từ 04/2027: 1 video dài 8–12 phút mỗi 2 tuần cho Tiền trong túi bạn (ghép từ 4–5 video ngắn cùng chủ đề + phần mở rộng)',
      'Mở nhóm Zalo/Facebook "Tiền trong túi bạn" và form email, tặng 1 file miễn phí (bảng chi tiêu 50/30/20)',
      'Ghim link nhóm/quà ở mọi bình luận ghim',
      'Xây kênh từ số 0: công khai hành trình (số follower, doanh thu hằng tháng) làm nội dung',
      'Đăng ký thông tin thuế Mỹ trên AdSense để tránh bị giữ 30%',
      'Ngân sách tối đa 1 tr/tháng (VoiceStudio, nhạc, công cụ)',
    ],
  },
  {
    id: 'g2', no: 2, title: 'Bật kiếm tiền', from: '2027-07-01', to: '2027-12-31', hours: '12–15 giờ/tuần',
    context: 'Thu nhập chính vẫn là lương.',
    goal: 'Có đồng tiền đầu tiên từ cả 3 nguồn.',
    gate: [
      ['Follower kênh chính', '≥ 50.000', ''],
      ['YouTube Partner Program', 'Đã bật', '1.000 sub + 4.000 giờ xem'],
      ['Danh sách riêng', '≥ 3.000', ''],
      ['Doanh thu tháng 12/2027', '≥ 10 tr', ''],
    ],
    tasks: [
      'Video dài 1/tuần. Đạt YPP qua 4.000 giờ xem (Shorts không tính giờ xem)',
      'Bật kiếm tiền Facebook (nội dung thước phim) khi đủ điều kiện',
      'Ra sản phẩm nhỏ đầu tiên: bộ template Remotion/kịch bản hoặc "Bộ công cụ làm video ngắn bằng AI", giá 299–499k',
      'Bán thử cho danh sách riêng trước, mục tiêu 50 người mua',
      'Làm media kit 1 trang (follower, view TB, nhân khẩu học, giá) gửi 20 nhãn hàng tài chính',
      'Nhận 1–2 booking đầu tiên, chấp nhận giá thấp để có case',
      'Mở hồ sơ hộ kinh doanh/kê khai thuế khi có doanh thu đều',
    ],
  },
  {
    id: 'g3', no: 3, title: 'Tăng tốc', from: '2028-01-01', to: '2028-06-30', hours: '15–20 giờ/tuần, thuê thêm người',
    context: 'Cân nhắc giảm giờ làm chính nếu doanh thu kênh ≥ 50% lương.',
    goal: 'Doanh thu 30–50 tr/tháng, có người phụ.',
    gate: [
      ['Follower kênh chính', '≥ 150.000', ''],
      ['View video dài/tháng', '≥ 300.000', ''],
      ['Danh sách riêng', '≥ 8.000', ''],
      ['Doanh thu TB 3 tháng', '≥ 35 tr/tháng', ''],
    ],
    tasks: [
      'Ra khoá học chính (1–1,5 tr): "Xây kênh video ngắn từ số 0 bằng AI", có cộng đồng học viên',
      'Mở bán theo đợt 2 lần/quý cho danh sách riêng',
      'Thuê 1 bạn part-time (5–8 tr) lo đăng bài, cắt video, trả lời bình luận',
      'Bảng giá booking chuẩn, mục tiêu 1 hợp đồng/tháng',
      'Thử bán tool creator (music-wave, video-dly) cho học viên dưới dạng gói trả phí',
      'Xem lại: nếu doanh thu kênh ≥ lương trong 3 tháng liên tiếp thì lập kế hoạch đi full-time',
    ],
  },
  {
    id: 'g4', no: 4, title: 'Chạm 1 tỷ/năm', from: '2028-07-01', to: '2028-12-31', hours: 'Full-time nếu qua cổng GĐ3',
    context: 'Chỉ đi full-time khi quỹ dự phòng ≥ 6 tháng chi phí.',
    goal: 'Doanh thu ổn định ≥ 83 tr/tháng.',
    gate: [
      ['Follower kênh chính', '≥ 300.000', ''],
      ['View video dài/tháng', '≥ 1.000.000', ''],
      ['Danh sách riêng', '≥ 15.000', ''],
      ['Doanh thu TB 3 tháng', '≥ 83 tr/tháng', '= 1 tỷ/năm'],
    ],
    tasks: [
      'Video dài 2/tuần, video ngắn 1/ngày (có người hỗ trợ)',
      'Booking 1–2 hợp đồng/tháng, ưu tiên hợp đồng dài hạn 3–6 tháng',
      'Khoá học thứ 2 hoặc gói nâng cao cho học viên cũ',
      'Mở lại 1 series tạm dừng thành kênh thứ 3 (tâm linh/truyện) nếu còn sức',
      'Kế toán riêng: tách doanh thu, chi phí, thuế',
    ],
  },
]

// Lịch làm việc mỗi tuần khi đi làm (GĐ1–GĐ2), ~12 giờ
export const WEEK = [
  ['Tối T2', '1,5 giờ', 'Đọc số liệu tuần trước, chọn 3 chủ đề, viết hook'],
  ['Tối T3', '1,5 giờ', 'Viết kịch bản 3 video ngắn'],
  ['Tối T5', '1,5 giờ', 'Giọng đọc + dựng (Remotion), render'],
  ['Thứ 7', '4 giờ', 'Video dài: kịch bản + dựng'],
  ['Chủ nhật', '2 giờ', 'Lên lịch đăng cả tuần, trả lời bình luận, nhắn nhóm Zalo'],
  ['Hằng ngày', '15 phút', 'Trả lời bình luận 1 giờ đầu sau khi đăng'],
]

// Quy tắc dừng / đổi hướng
export const RULES = [
  ['Ưu tiên việc làm', 'Đến khi có việc FE (hạn 31/03/2027), kênh không quá 6 giờ/tuần và không lấy giờ phỏng vấn.'],
  ['Không đụng quỹ', 'Không dùng quỹ học phí và quỹ khẩn cấp cho kênh. Chi phí kênh ≤ 1 tr/tháng đến khi có doanh thu.'],
  ['Cổng 30/06/2027', 'Chưa có video nào ≥ 50k view và giữ chân 3s < 40%: đổi định dạng (không đổi ngách) và chạy lại 3 tháng.'],
  ['Cổng 31/12/2027', 'Follower < 20k: dừng làm thêm series, dồn toàn bộ sức cho 1 kênh duy nhất.'],
  ['Full-time', 'Chỉ nghỉ việc chính khi doanh thu kênh ≥ lương 3 tháng liên tiếp và quỹ dự phòng ≥ 6 tháng.'],
  ['Không mua follower', 'Không mua follower/view, không chạy giveaway rác. Follower ảo làm hỏng giá booking và thuật toán.'],
]
