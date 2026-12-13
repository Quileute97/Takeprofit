export interface BookReview {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  author: string;
  category: 'tam-ly' | 'ky-thuat' | 'chung-khoan' | 'kinh-dien';
  categoryLabel: string;
  goodreadsScore: number;
  goodreadsRatings: string;
  pages: number;
  coverBg: [string, string];
  coverAccent: string;
  tagline: string;
  summary: string;
  keyTakeaways: string[];
  whoShouldRead: string;
}

export const BOOKS: BookReview[] = [
  {
    id: 'trading-in-the-zone',
    slug: 'trading-in-the-zone',
    title: 'Trading In The Zone',
    originalTitle: 'Giao Dịch Với Tâm Thế Vững Vàng',
    author: 'Mark Douglas',
    category: 'tam-ly',
    categoryLabel: 'Tâm lý giao dịch',
    goodreadsScore: 4.29,
    goodreadsRatings: '28.400+',
    pages: 240,
    coverBg: ['#0f2547', '#081226'],
    coverAccent: '#7cc8ff',
    tagline: 'Cuốn sách gối đầu giường về tư duy xác suất và kỷ luật cho mọi trader.',
    summary:
      'Mark Douglas chỉ ra vì sao những người thông minh nhất vẫn thua lỗ trên thị trường: họ cố dự đoán đúng từng lệnh thay vì tư duy theo chuỗi xác suất 20–30 lệnh.',
    keyTakeaways: [
      'Kết quả của một lệnh đơn lẻ là ngẫu nhiên; lợi thế (edge) chỉ bộc lộ qua cỡ mẫu đủ lớn.',
      'Chấp nhận hoàn toàn rủi ro trước khi bấm nút vào lệnh giúp loại bỏ nỗi sợ và sự do dự.',
      '5 sự thật cốt lõi của thị trường và bài tập rèn kỷ luật trên 20 lệnh liên tiếp.',
    ],
    whoShouldRead: 'Trader đã có phương pháp kỹ thuật nhưng hay dời Stop Loss, chốt non hoặc trả thù thị trường.',
  },
  {
    id: 'phuong-phap-moi-de-giao-dich-kiem-song',
    slug: 'phuong-phap-moi-de-giao-dich-kiem-song',
    title: 'Phương Pháp Mới Để Giao Dịch Kiếm Sống',
    originalTitle: 'The New Trading for a Living',
    author: 'TS. Alexander Elder',
    category: 'ky-thuat',
    categoryLabel: 'Hệ thống giao dịch',
    goodreadsScore: 4.19,
    goodreadsRatings: '16.900+',
    pages: 384,
    coverBg: ['#13332a', '#091915'],
    coverAccent: '#4ade80',
    tagline: 'Công thức 3M kinh điển: Mind (Tâm lý) – Method (Phương pháp) – Money (Quản lý vốn).',
    summary:
      'Bác sĩ tâm thần kiêm trader chuyên nghiệp Alexander Elder xây dựng khung giao dịch toàn diện từ kiểm soát cảm xúc, hệ thống Triple Screen đến quy tắc bảo vệ vốn 2% – 6%.',
    keyTakeaways: [
      'Quy tắc 2% mỗi lệnh và quy tắc 6% mỗi tháng (chạm mức lỗ 6% tháng thì nghỉ giao dịch hết tháng).',
      'Hệ thống 3 khung màn hình (Triple Screen) kết hợp xu hướng khung lớn và điểm vào khung nhỏ.',
      'Cách chấm điểm chất lượng giao dịch và ghi nhật ký kèm biểu đồ trước/sau.',
    ],
    whoShouldRead: 'Người mới và trader trung cấp cần một hệ thống đầy đủ cả phân tích lẫn quản trị rủi ro.',
  },
  {
    id: 'hoi-uc-cua-mot-thien-tai-dau-tu-chung-khoan',
    slug: 'hoi-uc-cua-mot-thien-tai-dau-tu-chung-khoan',
    title: 'Hồi Ức Của Một Thiên Tài Đầu Tư Chứng Khoán',
    originalTitle: 'Reminiscences of a Stock Operator',
    author: 'Edwin Lefèvre',
    category: 'kinh-dien',
    categoryLabel: 'Tiểu sử & Kinh điển',
    goodreadsScore: 4.21,
    goodreadsRatings: '31.200+',
    pages: 412,
    coverBg: ['#3b1f14', '#1a0d08'],
    coverAccent: '#f4c542',
    tagline: 'Hơn 100 năm qua, bản chất lòng tham và nỗi sợ trên phố Wall chưa từng thay đổi.',
    summary:
      'Cuốn tự truyện hư cấu dựa trên cuộc đời huyền thoại đầu cơ Jesse Livermore — người từng kiếm hàng trăm triệu USD trong đại khủng hoảng 1929 nhưng cũng nhiều lần phá sản khi phá vỡ kỷ luật.',
    keyTakeaways: [
      '"Tiền lớn không kiếm được nhờ mua ra bán vào liên tục, mà nhờ kiên nhẫn ngồi yên đúng xu hướng."',
      'Đừng bao giờ bình quân giá xuống (nhồi thêm lệnh khi đang lỗ).',
      'Thị trường không bao giờ sai, chỉ có nhận định cá nhân của chúng ta thường sai.',
    ],
    whoShouldRead: 'Mọi nhà đầu tư chứng khoán, forex, crypto muốn hiểu chu kỳ tâm lý thị trường.',
  },
  {
    id: 'chet-vi-chung-khoan',
    slug: 'chet-vi-chung-khoan',
    title: 'Chết Vì Chứng Khoán',
    originalTitle: 'How to Trade in Stocks / Jesse Livermore: World’s Greatest Stock Trader',
    author: 'Richard Smitten',
    category: 'kinh-dien',
    categoryLabel: 'Tiểu sử & Kinh điển',
    goodreadsScore: 4.14,
    goodreadsRatings: '8.500+',
    pages: 356,
    coverBg: ['#38101c', '#19060c'],
    coverAccent: '#fb7185',
    tagline: 'Góc khuất bi kịch phía sau ánh hào quang của nhà đầu cơ vĩ đại nhất thế kỷ 20.',
    summary:
      'Khắc họa trọn vẹn những đỉnh cao rực rỡ và vực sâu tâm lý của Jesse Livermore, để lại bài học xương máu về tách biệt tài sản an toàn cho gia đình khỏi vốn đầu cơ.',
    keyTakeaways: [
      'Luôn rút một phần lợi nhuận ra tài sản an toàn, tách biệt hoàn toàn với tài khoản rủi ro.',
      'Kỷ luật cảm xúc ngoài đời sống ảnh hưởng trực tiếp tới hiệu suất giao dịch.',
      'Cách nhận diện điểm xoay chiều (Pivotal Points) và giải ngân từng phần thăm dò.',
    ],
    whoShouldRead: 'Trader giao dịch đòn bẩy cao muốn có cái nhìn tỉnh táo về rủi ro nghề trading.',
  },
  {
    id: 'toi-da-kiem-2-trieu-do-la-tu-thi-truong-chung-khoan',
    slug: 'toi-da-kiem-2-trieu-do-la-tu-thi-truong-chung-khoan',
    title: 'Tôi Đã Kiếm 2.000.000 Đô La Từ Thị Trường Chứng Khoán Như Thế Nào?',
    originalTitle: 'How I Made $2,000,000 in the Stock Market',
    author: 'Nicolas Darvas',
    category: 'chung-khoan',
    categoryLabel: 'Đầu tư chứng khoán',
    goodreadsScore: 4.16,
    goodreadsRatings: '14.300+',
    pages: 268,
    coverBg: ['#1e1b4b', '#0d0b26'],
    coverAccent: '#8ba6ff',
    tagline: 'Cha đẻ lý thuyết Chiếc hộp Darvas: tránh xa tin đồn, chỉ đi theo giá và khối lượng.',
    summary:
      'Một vũ công chuyên nghiệp lưu diễn khắp thế giới đã biến 36.000 USD thành hơn 2 triệu USD chỉ bằng điện tín báo giá cuối ngày và phương pháp hộp tích lũy kết hợp Trailing Stop.',
    keyTakeaways: [
      'Rời xa bảng điện và đám đông tin đồn giúp quyết định khách quan hơn rất nhiều.',
      'Lý thuyết Hộp Darvas: chỉ mua khi cổ phiếu bứt phá đỉnh hộp kèm khối lượng đột biến.',
      'Nâng dần điểm dừng lỗ (Trailing Stop) ngay dưới đáy hộp mới để ăn trọn sóng tăng.',
    ],
    whoShouldRead: 'Nhà đầu tư bận rộn theo trường phái đà tăng trưởng (Momentum & Breakout).',
  },
  {
    id: 'tam-ly-hoc-dam-dong',
    slug: 'tam-ly-hoc-dam-dong',
    title: 'Tâm Lý Học Đám Đông',
    originalTitle: 'The Crowd: A Study of the Popular Mind',
    author: 'Gustave Le Bon',
    category: 'tam-ly',
    categoryLabel: 'Tâm lý giao dịch',
    goodreadsScore: 3.96,
    goodreadsRatings: '21.700+',
    pages: 232,
    coverBg: ['#27213c', '#110e1c'],
    coverAccent: '#c084fc',
    tagline: 'Giải mã hiện tượng FOMO, bong bóng tài sản và sự hoảng loạn bán tháo tập thể.',
    summary:
      'Tác phẩm xã hội học kinh điển năm 1895 giải thích vì sao một cá nhân lý trí khi hòa vào đám đông lại dễ bị lây nhiễm cảm xúc, tin vào khẩu hiệu và hành động bốc đồng.',
    keyTakeaways: [
      'Hiểu cơ chế hình thành bong bóng FOMO ở đỉnh và hoảng loạn bán tháo ở đáy.',
      'Giữ tư duy độc lập khi hội nhóm mạng xã hội đồng loạt hô hào một chiều.',
      'Đặt quy tắc định lượng trước phiên để không bị cuốn theo cảm xúc đám đông.',
    ],
    whoShouldRead: 'Nhà đầu tư hay bị tâm lý FOMO theo tin tức, hội nhóm phím hàng.',
  },
];
