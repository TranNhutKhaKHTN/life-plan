// stage: idea (chỉ là ý tưởng) → todo (đã rõ, chưa build) → building (đang build) → built (đã có bản chạy)
export const STAGES = [
  { id: 'idea', label: 'Ý tưởng', hint: 'Chưa verify, chưa action' },
  { id: 'todo', label: 'Chưa build', hint: 'Đã rõ hướng, chờ làm' },
  { id: 'building', label: 'Đang build', hint: 'Có code, chưa xong' },
  { id: 'built', label: 'Đã build', hint: 'Có bản chạy được' },
]

export const IDEAS = [
  {
    id: 'music', no: 1, stage: 'built', tag: 'Creator tool', folder: 'music-wave',
    title: 'Tool làm nhạc + ghép sóng nhạc',
    summary: 'Làm nhạc đơn giản bằng Suno, kết hợp tool tự build để ghép sóng nhạc (waveform) vào video.',
    who: 'Creator làm kênh nhạc, lofi, nhạc thiền trên YouTube/TikTok',
    next: [
      'Dùng tool tự làm 1 kênh nhạc thật để kiểm chứng quy trình',
      'Đo thời gian sản xuất 1 video trước và sau khi dùng tool',
      'Hỏi 5 creator xem họ có sẵn sàng trả tiền không',
    ],
  },
  {
    id: 'shorts', no: 2, stage: 'built', tag: 'Creator tool', folder: 'video-dly',
    title: 'Cắt short video từ video dài',
    summary: 'Chọn và cắt những đoạn hay từ một video dài thành nhiều video ngắn (shorts/reels).',
    who: 'Podcaster, streamer, kênh review, người làm clip tổng hợp',
    next: [
      'Tự động gợi ý đoạn hay (theo phụ đề, âm lượng, bình luận)',
      'Xuất sẵn khung dọc 9:16 kèm phụ đề',
      'So sánh với Opus Clip và các tool tương tự để tìm điểm khác biệt',
    ],
  },
  {
    id: 'spiritual', no: 3, stage: 'todo', tag: 'Creator tool',
    title: 'Ghép âm thanh + sub cho video tâm linh',
    summary: 'Tạo video đơn giản cho chủ đề tâm linh: chỉ gồm ảnh, âm thanh và phụ đề. Không cần dựng phức tạp.',
    who: 'Kênh phật pháp, kinh, truyện tâm linh, sách nói',
    next: [
      'Có thể dùng lại phần render từ tool 1 và tool 2',
      'Làm MVP: 1 ảnh + 1 file audio → video có sub tự động',
      'Thử đăng 10 video lên 1 kênh để đo hiệu quả',
    ],
  },
  {
    id: 'wedding', no: 4, stage: 'built', tag: 'Dịch vụ', folder: 'review-wedding-photos',
    title: 'Tool duyệt ảnh cưới',
    summary: 'Cô dâu chú rể xem và chọn ảnh cưới online, studio nhận danh sách ảnh đã chọn để chỉnh sửa.',
    who: 'Studio ảnh cưới, photographer freelance',
    next: [
      'Đưa cho 3 studio dùng thử miễn phí',
      'Hỏi họ hiện đang chọn ảnh bằng cách nào (Drive, Zalo…) và mất bao lâu',
      'Thử thu phí theo album hoặc theo tháng',
    ],
  },
  {
    id: 'devteam', no: 5, stage: 'idea', tag: 'Công ty / Team',
    title: 'Team giúp dev có việc + giải bài toán xã hội',
    summary: 'Xây công ty/team giúp anh em dev có việc trong lúc đi học hoặc khi thích nghiên cứu, cùng nhau giải quyết các vấn đề hiện có của xã hội.',
    who: 'Sinh viên IT, dev muốn làm part-time, khách hàng cần outsource nhỏ',
    next: [
      'Bắt đầu nhỏ: nhận 1–2 dự án outsource rồi chia việc cho 2–3 bạn sinh viên',
      'Các dự án khác trong danh sách này có thể là sản phẩm đầu tiên của team',
      'Viết rõ mô hình chia doanh thu trước khi rủ người',
    ],
  },
  {
    id: 'mba', no: 6, stage: 'building', tag: 'SaaS SME', folder: 'mba',
    title: 'MBA · Mini Business App',
    summary: 'Bộ app nhỏ phục vụ vận hành cho các mô hình kinh doanh nhỏ. Đang build tool check-in.',
    who: 'Quán cafe, spa, phòng gym, lớp học, cửa hàng nhỏ',
    next: [
      'Hoàn thiện tool check-in, đưa cho 1 cơ sở dùng thật',
      'Liệt kê 5 app nhỏ tiếp theo theo mức độ khách hỏi',
      'Tìm kênh bán: hội nhóm chủ quán, đối tác POS',
    ],
  },
  {
    id: 'company-ai', no: 8, stage: 'built', tag: 'AI / DevTool',
    title: 'Company Brain · AI tự động hoá quy trình',
    summary: 'Một repo giúp AI nắm toàn bộ context của công ty. Thành viên chỉ cần ra quyết định cho AI làm gì và review code, nhờ đó ship nhanh hơn và chất lượng đầu ra tốt hơn. Đã có bot full-stack đang chạy ở công ty hiện tại.',
    badges: ['🔥 Hiệu quả'],
    metric: ['−80%', 'khối lượng công việc tại công ty hiện tại'],
    flow: ['Nhận yêu cầu', 'Scan context liên quan', 'Làm rõ yêu cầu', 'Lên plan chi tiết', 'User ra quyết định', 'Approve & ship'],
    features: [
      ['Lưu vết quyết định', 'Mỗi khi nhân viên dùng AI để ra quyết định, mọi thay đổi và quyết định đều được lưu lại: ai quyết, quyết gì, vì sao, code thay đổi ra sao.'],
      ['Đánh giá năng lực bằng AI', 'Khi cần tracking lại hoặc đánh giá năng lực nhân viên, AI quét toàn bộ lịch sử quyết định và đưa ra kết quả.'],
    ],
    who: 'Công ty phần mềm, agency, team product 5–50 người',
    next: [
      'Ghi lại số liệu trước/sau ở công ty hiện tại (thời gian ship, số PR, bug) để làm case study',
      'Tách phần dùng chung khỏi phần đặc thù công ty để cài được cho công ty khác',
      'Tìm 2–3 công ty quen để triển khai thử, có thể thu phí setup + phí hằng tháng',
      'Đây là ứng viên mạnh nhất: đã có sản phẩm chạy thật và có kết quả đo được',
    ],
  },
  {
    id: 'launchpad', no: 9, stage: 'idea', tag: 'Công ty / Team',
    title: 'Launchpad · Bệ phóng cho app vibe code',
    summary: 'Công ty làm bệ phóng cho anh em có app vibe code hay muốn triển khai nhưng chưa có kinh nghiệm và chưa có pháp nhân. Công ty lo phần pháp lý, thanh toán, kiểm tra chất lượng để app lên được thị trường và có doanh thu.',
    problem: 'Rất nhiều anh em vibe code ra phần mềm hay nhưng không đưa lên được vì vướng pháp lý (pháp nhân, hoá đơn, thuế) và thanh toán (cổng payment cần doanh nghiệp).',
    flow: ['Anh em có app vibe code', 'Audit, đánh giá chất lượng', 'Launch dưới pháp nhân công ty', 'Thu tiền qua payment của công ty', 'Anh em tự quản lý thu chi, minh bạch', 'Có khách đều → hỗ trợ tách pháp nhân riêng'],
    features: [
      ['Audit trước khi launch', 'Hợp tác cùng anh em phát triển phần mềm, audit và đánh giá chất lượng (bảo mật, hiệu năng, trải nghiệm) trước khi ra mắt.'],
      ['Hỗ trợ payment', 'Cung cấp cổng thanh toán dưới pháp nhân công ty để app thu được tiền ngay.'],
      ['Minh bạch thu chi', 'Anh em là người quản lý doanh thu và chi phí của app mình, công ty chỉ giữ vai trò pháp nhân và vận hành.'],
      ['Tách pháp nhân khi thành công', 'Khi dự án có khách hàng đều đặn, hỗ trợ anh em thành lập công ty riêng và chuyển giao.'],
    ],
    revenue: 'Phí cố định, hoặc 2–3% lợi nhuận (doanh thu − chi phí) khi app có doanh thu trên 10 tr/tháng. Đủ để duy trì hoạt động công ty.',
    who: 'Indie dev, sinh viên IT, người làm sản phẩm bằng AI/vibe code chưa có công ty',
    next: [
      'Hỏi luật sư về mô hình: hợp đồng hợp tác kinh doanh (BCC), xuất hoá đơn và thuế khi thu tiền thay cho app của người khác',
      'Tính số app cần để hoà vốn: 2–3% của 5 tr lợi nhuận chỉ là 100–150k/tháng, nên cân nhắc thêm phí setup/audit hoặc phí cố định',
      'Viết quy định rõ: app nào được nhận, nội dung cấm, ai chịu trách nhiệm khi có khiếu nại',
      'Thử với 2–3 app của bạn bè trước. Có thể kết hợp với ý tưởng #5 (team dev) và dùng Company Brain để audit',
    ],
  },
  {
    id: 'seafood', no: 7, stage: 'idea', tag: 'Thương mại',
    title: 'Bỏ mối hải sản cho nhà hàng, quán nhậu',
    summary: 'Cung cấp hải sản giá hợp lý cho nhà hàng và quán nhậu.',
    who: 'Nhà hàng, quán nhậu, quán ốc',
    next: [
      'Phỏng vấn 10 chủ quán: hiện mua từ đâu, giá bao nhiêu, gặp vấn đề gì',
      'Tìm 2–3 nguồn hàng và so giá với giá quán đang mua',
      'Tính chi phí vận chuyển, bảo quản và hao hụt trước khi đầu tư',
    ],
  },
]
