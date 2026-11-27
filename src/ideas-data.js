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
    badges: ['⏳ Giai đoạn 2'],
    title: 'Launchpad · Studio launch app vibe code',
    summary: 'Studio giúp anh em có app vibe code hay đưa sản phẩm ra thị trường: audit chất lượng, định giá, thanh toán, pháp lý và vận hành. Pháp nhân chỉ là một phần trong gói. Giá trị chính là kinh nghiệm launch.',
    problem: 'Rất nhiều anh em vibe code ra phần mềm hay nhưng không đưa lên được vì vướng pháp lý (pháp nhân, hoá đơn, thuế), thanh toán (cổng payment cần doanh nghiệp) và thiếu kinh nghiệm launch.',
    flow: ['Anh em có app vibe code', 'Xét duyệt theo quy định nhận app', 'Audit chất lượng (thu phí)', 'Launch: thanh toán, pháp lý, định giá', 'Thu tiền qua công ty, chia % doanh thu', 'Có khách đều → hỗ trợ tách pháp nhân riêng'],
    features: [
      ['Audit trước khi launch', 'Audit bảo mật, hiệu năng, trải nghiệm trước khi ra mắt. Dùng Company Brain để làm nhanh, đây là điểm khác biệt.'],
      ['Gói launch trọn bộ', 'Cổng thanh toán, pháp lý, định giá, landing page, kênh bán đầu tiên. Không chỉ cho mượn pháp nhân.'],
      ['Minh bạch doanh thu', 'Tiền đi qua tài khoản công ty nên doanh thu kiểm chứng được. Anh em xem báo cáo thu chi của app mình bất cứ lúc nào.'],
      ['Tách pháp nhân khi thành công', 'Khi app có khách đều đặn, hỗ trợ thành lập công ty riêng và chuyển giao, kèm phí chuyển giao hoặc giữ một ít cổ phần.'],
    ],
    pricing: [
      ['Phí audit / setup', 'Thu một lần trước khi launch, có tiền ngay'],
      ['% doanh thu', 'Khoảng 5–10% doanh thu, thay vì 2–3% lợi nhuận tự khai'],
      ['Phí chuyển giao', 'Khi app tách pháp nhân: thu phí hoặc giữ một ít cổ phần'],
    ],
    revenue: 'Phí audit/setup cố định + 5–10% doanh thu + phí chuyển giao hoặc cổ phần khi app tách ra.',
    risks: [
      ['Thuế & trách nhiệm pháp lý', 'Tiền qua tài khoản công ty là doanh thu của công ty. Công ty chịu thuế, hoá đơn, khiếu nại, dữ liệu cá nhân. Cần kế toán/luật sư thiết kế hợp đồng trước.'],
      ['App xấu dùng pháp nhân', 'App lừa đảo, nội dung vi phạm kéo công ty vào rắc rối. Cần quy định nhận app và quyền gỡ app.'],
      ['Mất app tốt, giữ app yếu', 'App thành công tách ra đi. Điều khoản phí chuyển giao/cổ phần giải quyết việc này.'],
      ['Pháp nhân dễ có', 'Tự đăng ký hộ kinh doanh/công ty chỉ vài triệu. Phải bán kinh nghiệm launch, không bán pháp nhân.'],
    ],
    scores: [
      ['Vấn đề có thật', 4, 'Cao'],
      ['Mô hình doanh thu', 3, 'Khá (sau khi chỉnh)'],
      ['Rủi ro pháp lý', 4, 'Cao', true],
      ['Hợp kỹ năng của bạn', 3, 'Khá'],
      ['Hợp tình hình trước mắt', 1, 'Thấp', true],
    ],
    verdict: 'Để ở giai đoạn 2, sau khi có thu nhập ổn định. Làm Company Brain trước, rồi dùng nó làm công cụ audit cho Launchpad.',
    who: 'Indie dev, sinh viên IT, người làm sản phẩm bằng AI/vibe code chưa có công ty',
    next: [
      'Hỏi kế toán/luật sư cách thu tiền thay app của người khác: hợp đồng hợp tác kinh doanh (BCC), hoá đơn, thuế, chứng từ chi trả',
      'Hỏi 5 anh em vibe coder: có sẵn sàng trả phí audit/setup không, mức bao nhiêu',
      'Viết quy định nhận app: nội dung cấm, ai chịu trách nhiệm khi có khiếu nại, quyền gỡ app',
      'Soạn mẫu điều khoản chuyển giao khi app tách pháp nhân (phí hoặc cổ phần)',
      'Thử thủ công với 2–3 app của bạn bè. Có thể kết hợp ý tưởng #5 (team dev)',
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
