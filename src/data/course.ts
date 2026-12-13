export interface CourseLesson {
  number: number;
  slug: string;
  title: string;
  readMinutes: number;
  visualTheme: 'chart' | 'clock' | 'shield' | 'calc' | 'terminal' | 'risk' | 'plan';
  comingSoon?: boolean;
}

export interface CourseChapter {
  id: string;
  number: number;
  title: string;
  durationText: string;
  lessons: CourseLesson[];
}

export const FOREX_101_OUTCOMES = [
  'Giải thích được forex, CFD và tình trạng pháp lý của forex ở Việt Nam',
  'Tính được pip, lot, ký quỹ và chi phí của một lệnh',
  'Đặt, sửa lệnh có dừng lỗ và chốt lời trên MT5',
  'Tự tra giấy phép của sàn trước khi nạp tiền',
  'Chọn khối lượng lệnh sao cho mỗi lần thua chỉ mất khoảng 1% tài khoản',
  'Viết kế hoạch giao dịch, ghi nhật ký và biết lúc nào nên lên tài khoản thật',
];

export const FOREX_101_CHAPTERS: CourseChapter[] = [
  {
    id: 'chuong-1',
    number: 1,
    title: 'Forex là gì và có nên bắt đầu không',
    durationText: 'khoảng 1 giờ 30 phút',
    lessons: [
      { number: 1, slug: 'forex-la-gi', title: 'Forex là gì và vận hành thế nào', readMinutes: 47, visualTheme: 'chart' },
      { number: 2, slug: 'gio-giao-dich-vang', title: 'Thị trường mở cửa lúc nào & Giờ giao dịch các phiên', readMinutes: 16, visualTheme: 'clock' },
      { number: 3, slug: 'cfd-la-gi', title: 'CFD: thứ bạn thực sự mua bán ở sàn', readMinutes: 15, visualTheme: 'terminal' },
      { number: 4, slug: 'forex-co-hop-phap-o-viet-nam-khong', title: 'Forex ở Việt Nam: pháp lý và rủi ro', readMinutes: 9, visualTheme: 'shield' },
    ],
  },
  {
    id: 'chuong-2',
    number: 2,
    title: 'Cặp tiền, giá, pip và lot',
    durationText: 'khoảng 50 phút',
    lessons: [
      { number: 5, slug: 'cap-tien-te-trong-forex-la-gi', title: 'Cặp tiền tệ và cách đọc báo giá', readMinutes: 15, visualTheme: 'chart' },
      { number: 6, slug: 'bid-ask-la-gi', title: 'Giá Bid, giá Ask', readMinutes: 8, visualTheme: 'calc' },
      { number: 7, slug: 'long-short-la-gi', title: 'Mua và bán: Long, Short', readMinutes: 10, visualTheme: 'chart' },
      { number: 8, slug: 'pip-va-point-la-gi', title: 'Pip và point', readMinutes: 7, visualTheme: 'calc' },
      { number: 9, slug: 'lot-la-gi', title: 'Lot: khối lượng một lệnh', readMinutes: 8, visualTheme: 'calc' },
    ],
  },
  {
    id: 'chuong-3',
    number: 3,
    title: 'Đòn bẩy và ký quỹ',
    durationText: 'khoảng 45 phút',
    lessons: [
      { number: 10, slug: 'don-bay-la-gi', title: 'Đòn bẩy (Leverage) hoạt động ra sao', readMinutes: 9, visualTheme: 'risk' },
      { number: 11, slug: 'margin-forex-la-gi', title: 'Ký quỹ (Margin)', readMinutes: 16, visualTheme: 'calc' },
      { number: 12, slug: 'thuat-ngu-trong-giao-dich-ky-quy', title: 'Balance, Equity, Free Margin, Margin Level', readMinutes: 12, visualTheme: 'terminal' },
      { number: 13, slug: 'stop-out-la-gi', title: 'Margin Call và Stop Out', readMinutes: 7, visualTheme: 'risk' },
    ],
  },
  {
    id: 'chuong-4',
    number: 4,
    title: 'Chi phí giao dịch',
    durationText: 'khoảng 50 phút',
    lessons: [
      { number: 14, slug: 'spread-la-gi', title: 'Spread (chênh lệch giá mua bán)', readMinutes: 12, visualTheme: 'calc' },
      { number: 15, slug: 'commission-la-gi', title: 'Phí hoa hồng (Commission)', readMinutes: 12, visualTheme: 'calc' },
      { number: 16, slug: 'swap-la-gi', title: 'Phí qua đêm (Swap)', readMinutes: 14, visualTheme: 'clock' },
      { number: 17, slug: 'truot-gia-la-gi', title: 'Trượt giá (Slippage)', readMinutes: 9, visualTheme: 'risk' },
    ],
  },
  {
    id: 'chuong-5',
    number: 5,
    title: 'MT5 và đặt lệnh',
    durationText: 'khoảng 1 giờ 10 phút',
    lessons: [
      { number: 18, slug: 'webtrader-la-gi', title: 'Cài đặt và làm quen MT5 / WebTrader', readMinutes: 16, visualTheme: 'terminal' },
      { number: 19, slug: 'tai-khoan-demo-la-gi', title: 'Mở tài khoản demo & tập trade đúng cách', readMinutes: 11, visualTheme: 'terminal' },
      { number: 20, slug: 'cac-loai-lenh-giao-dich', title: 'Các loại lệnh: Market, Limit, Stop', readMinutes: 8, visualTheme: 'chart' },
      { number: 21, slug: 'stop-loss-la-gi', title: 'Dừng lỗ (Stop Loss): đặt ở đâu, đặt thế nào', readMinutes: 21, visualTheme: 'risk' },
      { number: 22, slug: 'take-profit-la-gi', title: 'Chốt lời (Take Profit)', readMinutes: 11, visualTheme: 'plan' },
    ],
  },
  {
    id: 'chuong-6',
    number: 6,
    title: 'Đọc thị trường: phân tích cơ bản & kỹ thuật',
    durationText: 'khoảng 1 giờ 35 phút',
    lessons: [
      { number: 23, slug: 'lich-kinh-te-la-gi', title: 'Lịch kinh tế & cách tránh bẫy tin tức mạnh', readMinutes: 14, visualTheme: 'clock' },
      { number: 24, slug: 'cpi-la-gi', title: 'CPI, Lãi suất FED & Non-Farm tác động gì tới tỷ giá', readMinutes: 13, visualTheme: 'chart' },
      { number: 25, slug: 'bos-choch-la-gi', title: 'Cấu trúc thị trường, Xu hướng, BOS & CHoCH', readMinutes: 15, visualTheme: 'chart' },
      { number: 26, slug: 'vung-cung-cau-la-gi', title: 'Hỗ trợ kháng cự & Vùng cung cầu (Supply Demand)', readMinutes: 16, visualTheme: 'chart' },
      { number: 27, slug: 'breakout-la-gi', title: 'Breakout thật vs Phá vỡ giả (False Breakout)', readMinutes: 12, visualTheme: 'chart' },
      { number: 28, slug: 'phan-ky-la-gi', title: 'Chỉ báo RSI, MACD và tín hiệu Phân kỳ', readMinutes: 11, visualTheme: 'chart' },
    ],
  },
  {
    id: 'chuong-7',
    number: 7,
    title: 'Chọn sàn giao dịch an toàn',
    durationText: 'khoảng 45 phút',
    lessons: [
      { number: 29, slug: 'top-san-forex-o-anh', title: 'Cách tự kiểm tra giấy phép FCA, ASIC, CySEC tận nguồn', readMinutes: 15, visualTheme: 'shield' },
      { number: 30, slug: 'dau-hieu-san-forex-lua-dao', title: '7 dấu hiệu nhận diện sàn ôm lệnh, lừa đảo', readMinutes: 14, visualTheme: 'shield' },
      { number: 31, slug: 'huong-dan-nap-rut-an-toan', title: 'Nguyên tắc nạp rút và bảo mật tài khoản giao dịch', readMinutes: 11, visualTheme: 'shield' },
    ],
  },
  {
    id: 'chuong-8',
    number: 8,
    title: 'Quản lý vốn và tâm lý giao dịch',
    durationText: 'khoảng 1 giờ 05 phút',
    lessons: [
      { number: 32, slug: 'quan-ly-von-khi-thi-quy', title: 'Quy tắc rủi ro 1% và giới hạn lỗ ngày / lỗ tổng', readMinutes: 15, visualTheme: 'risk' },
      { number: 33, slug: 'ty-le-risk-reward', title: 'Tỷ lệ Risk:Reward và kỳ vọng toán học (Expectancy)', readMinutes: 12, visualTheme: 'calc' },
      { number: 34, slug: 'vi-sao-lai-100-thi-be-teo-ma-mat-100-thi-dau-the', title: 'Ác cảm mất mát (Loss Aversion) và bẫy gồng lỗ', readMinutes: 11, visualTheme: 'plan' },
      { number: 35, slug: 'dep-dat-muc-tieu-theo-ngay-di', title: 'Vì sao không nên đặt mục tiêu lợi nhuận theo ngày', readMinutes: 10, visualTheme: 'plan' },
    ],
  },
  {
    id: 'chuong-9',
    number: 9,
    title: 'Lập kế hoạch, Backtest và chuyển sang tiền thật',
    durationText: 'khoảng 55 phút',
    lessons: [
      { number: 36, slug: 'ke-hoach-giao-dich', title: 'Cách lập Kế hoạch giao dịch (Trading Plan) hoàn chỉnh', readMinutes: 14, visualTheme: 'plan' },
      { number: 37, slug: 'backtest-la-gi', title: 'Backtest chiến lược trên dữ liệu quá khứ đúng cách', readMinutes: 15, visualTheme: 'chart' },
      { number: 38, slug: 'nhat-ky-giao-dich', title: 'Ghi Nhật ký giao dịch & đánh giá sau mỗi 30 lệnh', readMinutes: 12, visualTheme: 'plan' },
      { number: 39, slug: 'khi-nao-len-tai-khoan-that', title: 'Checklist 5 điều kiện trước khi nạp tài khoản thật nhỏ', readMinutes: 10, visualTheme: 'shield', comingSoon: true },
    ],
  },
];

export const FOREX_101_QUIZ = [
  {
    id: 'q1',
    question: 'Tài khoản 1.000 USD, bạn chấp nhận rủi ro tối đa 1% cho lệnh EUR/USD có khoảng dừng lỗ (Stop Loss) là 25 pip. Khối lượng lệnh phù hợp là bao nhiêu?',
    options: [
      '0.40 lot',
      '0.04 lot',
      '0.10 lot',
      '1.00 lot',
    ],
    correctIndex: 1,
    explanation: 'Rủi ro 1% của 1.000 USD = 10 USD. Trên EUR/USD, 1 pip của 0.01 lot = 0.10 USD ⇒ 25 pip của 0.01 lot = 2.5 USD. Vậy để rủi ro đúng 10 USD, khối lượng là 10 / 2.5 × 0.01 = 0.04 lot.',
  },
  {
    id: 'q2',
    question: 'Đòn bẩy (Leverage) cao như 1:500 hay 1:1000 trực tiếp làm thay đổi yếu tố nào trong tài khoản?',
    options: [
      'Làm tăng giá trị 1 pip của cùng một khối lượng lot',
      'Giảm số tiền ký quỹ (Margin) cần khóa để mở cùng một khối lượng lệnh',
      'Tự động tăng tỷ lệ thắng của chiến lược',
      'Làm giảm phí spread của sàn',
    ],
    correctIndex: 1,
    explanation: 'Đòn bẩy chỉ làm giảm mức ký quỹ (Margin) ban đầu. Giá trị mỗi pip phụ thuộc vào khối lượng Lot bạn đặt chứ không phụ thuộc đòn bẩy.',
  },
  {
    id: 'q3',
    question: 'Cách đáng tin cậy nhất để kiểm chứng một sàn forex có giấy phép thật hay không là gì?',
    options: [
      'Xem ảnh chụp giấy phép đăng trên fanpage hoặc quảng cáo của sàn',
      'Tra trực tiếp mã số giấy phép trên website cơ quan quản lý (FCA, ASIC, CySEC) và đối chiếu đúng tên miền chính thức',
      'Chọn sàn hứa hẹn bonus nạp tiền 200% và cam kết bao lỗ',
      'Hỏi nhân viên tư vấn gọi điện mời chào',
    ],
    correctIndex: 1,
    explanation: 'Ảnh giấy phép rất dễ làm giả hoặc mạo danh tên công ty trùng tên. Chỉ khi tra trên thanh ghi của FCA/ASIC/CySEC và thấy khớp đúng tên miền (Approved Domain) mới xác thực được.',
  },
];

export const FOREX_101_FAQS = [
  {
    q: 'Khóa học Forex 101 trên TAKEPROFIT (takeprofit.cloud) có thu phí hay bắt mở tài khoản sàn nào không?',
    a: 'Hoàn toàn miễn phí 100%, không cần đăng ký tài khoản, không ép buộc mở tài khoản tại bất kỳ sàn nào. Tiến độ học của bạn được lưu tự động ngay trên trình duyệt thiết bị của bạn.',
  },
  {
    q: 'Tôi chưa biết gì về tài chính có học được không?',
    a: 'Khóa học được viết riêng cho người bắt đầu từ con số 0. Các thuật ngữ tiếng Anh như Pip, Lot, Spread, Margin, Stop Out đều có ví dụ tính nhẩm bằng con số cụ thể.',
  },
  {
    q: 'Học bao lâu thì có thể nạp tiền giao dịch thật?',
    a: 'Đừng vội nạp tiền thật ngay khi vừa đọc xong lý thuyết. Hãy hoàn thành đủ 9 chương, thực hành tối thiểu 50–100 lệnh trên tài khoản Demo theo đúng một kế hoạch giao dịch có ghi nhật ký, sau đó mới bắt đầu bằng tài khoản Cent hoặc số vốn nhỏ mà nếu mất không ảnh hưởng tới sinh hoạt.',
  },
];
