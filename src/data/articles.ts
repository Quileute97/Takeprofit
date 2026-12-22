export interface CategoryMeta {
  slug: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  badgeCount: string;
  tagLabel: string;
}

export interface ArticleSection {
  id: string;
  number?: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    text: string;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  date: string;
  readMinutes: number;
  author: string;
  authorRole: string;
  sourcesCount: number;
  sponsored?: boolean;
  starterOrder?: number;
  visualType:
    | 'backtest'
    | 'smc'
    | 'breakout'
    | 'ea'
    | 'gold'
    | 'plan'
    | 'journal'
    | 'divergence'
    | 'propfirm'
    | 'liquidity'
    | 'demo'
    | 'supply'
    | 'psychology'
    | 'regulator'
    | 'macro'
    | 'stock'
    | 'legend';
  sections: ArticleSection[];
  faqs?: { q: string; a: string }[];
  sources?: { title: string; org: string; url: string }[];
}

export const CATEGORIES: Record<string, CategoryMeta> = {
  'kien-thuc-forex': {
    slug: 'kien-thuc-forex',
    name: 'Kiến thức Forex',
    shortDesc: 'Phân tích kỹ thuật, mô hình nến, chỉ báo và quản lý vốn.',
    longDesc:
      'Hệ thống bài viết chuyên sâu về giao dịch ngoại hối: từ đọc cấu trúc thị trường (Price Action, SMC), sử dụng chỉ báo RSI/MACD, kiểm thử chiến lược (Backtest) tới quản trị vốn thực chiến.',
    badgeCount: '117 bài',
    tagLabel: 'Nền tảng',
  },
  'kien-thuc-chung-khoan': {
    slug: 'kien-thuc-chung-khoan',
    name: 'Kiến thức chứng khoán',
    shortDesc: 'Cổ phiếu, định giá, đầu tư dài hạn.',
    longDesc:
      'Kiến thức chứng khoán cho nhà đầu tư Việt: cổ phiếu, trái phiếu, chỉ số P/E, ROE, EPS, ROCE, Hệ số Beta, cách đọc bảng giá HOSE/HNX/UPCoM và phân tích báo cáo tài chính doanh nghiệp.',
    badgeCount: '101 bài',
    tagLabel: 'Đầu tư',
  },
  'khoa-hoc-forex-cho-nguoi-moi-bat-dau': {
    slug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    name: 'Khóa học Forex cho người mới',
    shortDesc: 'Lộ trình bài bản cho người mới, từ con số 0.',
    longDesc:
      'Các bài học nền tảng giúp người mới làm chủ khái niệm Pip, Lot, Spread, Đòn bẩy, Ký quỹ, cách đọc Lịch kinh tế và thao tác đặt lệnh an toàn trên MT5 / WebTrader.',
    badgeCount: '94 bài',
    tagLabel: 'Cho người mới',
  },
  'danh-gia-chi-tiet-cac-san-forex': {
    slug: 'danh-gia-chi-tiet-cac-san-forex',
    name: 'Đánh giá sàn Forex',
    shortDesc: 'Giấy phép, phí giao dịch, nạp rút của từng sàn.',
    longDesc:
      'Tổng hợp đánh giá khách quan từng sàn môi giới và các cơ quan cấp phép hàng đầu thế giới (FCA Anh, ASIC Úc, CySEC Síp, NFA Mỹ, FSA Nhật Bản) để bạn tự kiểm chứng trước khi nạp tiền.',
    badgeCount: '58 bài',
    tagLabel: 'Chọn sàn',
  },
  'bai-viet': {
    slug: 'bai-viet',
    name: 'Chuyện Trading',
    shortDesc: 'Góc nhìn, tâm lý, bài học thực chiến.',
    longDesc:
      'Những câu chuyện thật phía sau biểu đồ nến: tâm lý sợ mất mát, trải nghiệm thi quỹ cấp vốn (Prop Firm), những sai lầm phải trả bằng tiền thật và cách giữ nghề bền vững.',
    badgeCount: '64 bài',
    tagLabel: 'Góc nhìn',
  },
  'huong-dan-mo-tai-khoan-forex': {
    slug: 'huong-dan-mo-tai-khoan-forex',
    name: 'Hướng dẫn mở tài khoản',
    shortDesc: 'Đăng ký, xác minh KYC, nạp rút an toàn.',
    longDesc:
      'Hướng dẫn từng bước mở tài khoản, xác minh danh tính (KYC), bảo mật 2 lớp và quy trình nạp rút tiền an toàn cho nhà đầu tư mới.',
    badgeCount: '32 bài',
    tagLabel: 'Hướng dẫn',
  },
  'ngoi-den-huyen-thoai': {
    slug: 'ngoi-den-huyen-thoai',
    name: 'Ngôi đền huyền thoại',
    shortDesc: 'Chân dung các trader & nhà đầu tư huyền thoại.',
    longDesc:
      'Học từ phương pháp và triết lý quản trị rủi ro của các huyền thoại phố Wall: Jesse Livermore, George Soros, Paul Tudor Jones, Stanley Druckenmiller, Ed Seykota và Mark Minervini.',
    badgeCount: '24 bài',
    tagLabel: 'Huyền thoại',
  },
  'tong-hop-khuyen-mai-forex': {
    slug: 'tong-hop-khuyen-mai-forex',
    name: 'Khuyến mãi Forex',
    shortDesc: 'Bonus, hoàn phí và ưu đãi đang diễn ra.',
    longDesc:
      'Tổng hợp các chương trình thưởng nạp tiền, miễn phí qua đêm (Swap-free) và điều khoản rút tiền chi tiết bạn cần đọc kỹ trước khi tham gia.',
    badgeCount: '12 bài',
    tagLabel: 'Ưu đãi',
  },
  'tong-hop-cuoc-thi-forex': {
    slug: 'tong-hop-cuoc-thi-forex',
    name: 'Cuộc thi Forex',
    shortDesc: 'Giải đấu trading Demo & Live có thưởng.',
    longDesc:
      'Cập nhật lịch thi đấu các giải trading quốc tế và trong nước, quy tắc xếp hạng và kinh nghiệm quản lý drawdown khi thi đấu.',
    badgeCount: '9 bài',
    tagLabel: 'Sự kiện',
  },
  'tin-doi-tac': {
    slug: 'tin-doi-tac',
    name: 'Tin đối tác',
    shortDesc: 'Thông tin cập nhật nền tảng từ các đối tác sàn.',
    longDesc:
      'Tin tức sản phẩm, nâng cấp nền tảng và thông báo chính thức từ các đối tác môi giới trên TAKEPROFIT.',
    badgeCount: '15 bài',
    tagLabel: 'Đối tác',
  },
};

export const ARTICLES: Article[] = [
  {
    slug: 'backtest-la-gi',
    title: 'Backtest là gì? Cách backtest chiến lược forex đúng cách',
    excerpt:
      'Backtest là kiểm tra chiến lược giao dịch trên dữ liệu giá quá khứ. Cách backtest thủ công, bằng TradingView Bar Replay, MT5 Strategy Tester và các bẫy cần tránh.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 6,
    starterOrder: 1,
    visualType: 'backtest',
    sections: [
      {
        id: '1-backtest-la-gi',
        number: '01',
        heading: '1. Backtest là gì? Khác forward test thế nào?',
        paragraphs: [
          'Backtest là kiểm tra một chiến lược giao dịch trên dữ liệu giá quá khứ: áp dụng đúng quy tắc của chiến lược lên biểu đồ cũ để xem nếu đã giao dịch như vậy thì tỷ lệ thắng (Winrate), lãi lỗ trung bình và mức sụt giảm tài khoản lớn nhất (Max Drawdown) ra sao.',
          'Backtest giúp loại bỏ nhanh những ý tưởng kém hiệu quả trước khi bạn đánh đổi bằng tiền thật. Tuy nhiên, kết quả backtest không bao giờ đảm bảo lợi nhuận tương lai nếu bạn rơi vào bẫy nhìn trước nến bên phải (Look-ahead Bias) hoặc bỏ qua chi phí Spread + Slippage.',
        ],
        table: {
          headers: ['Cách backtest', 'Phù hợp với', 'Ưu điểm', 'Hạn chế'],
          rows: [
            ['Thủ công trên biểu đồ tĩnh', 'Price Action, mô hình nến', 'Không cần công cụ trả phí', 'Rất dễ nhìn thấy trước phần giá tương lai'],
            ['Bar Replay trên TradingView', 'SMC, Cung cầu, đa khung thời gian', 'Che hoàn toàn nến tương lai, chạy từng cây nến', 'Cần tự ghi nhật ký lệnh vào bảng Excel'],
            ['Strategy Tester trên MT5', 'EA, chiến lược định lượng bằng code', 'Chạy hàng nghìn lệnh trong vài phút, xuất báo cáo tự động', 'Dễ tối ưu quá mức (Curve-fitting) thông số'],
          ],
        },
      },
      {
        id: '2-chuan-bi-truoc-khi-backtest',
        number: '02',
        heading: '2. Chuẩn bị quy tắc rõ ràng trước khi backtest',
        paragraphs: [
          'Viết bộ quy tắc ra giấy rõ đến mức một người khác làm theo cũng ra cùng một kết quả. Câu "mua khi thấy nến rút chân đẹp" không thể backtest được vì tiêu chuẩn "đẹp" thay đổi theo cảm tính.',
        ],
        bullets: [
          'Điều kiện xu hướng: Chỉ tìm lệnh Mua khi giá khung H4 đóng cửa trên đường EMA 200.',
          'Vùng chờ giá: Chờ giá hồi về vùng Cầu (Demand Zone) H4 còn nguyên vẹn chưa bị chạm lại.',
          'Tín hiệu kích hoạt: Vào lệnh khi khung H1 xuất hiện nến Bullish Engulfing hoặc CHoCH tăng trong vùng Cầu.',
          'Quản lý lệnh cố định: Đặt Stop Loss cách mép dưới vùng Cầu 5 pip; chốt lời cố định tại 2R; rủi ro đúng 1% mỗi lệnh.',
        ],
      },
      {
        id: '3-cach-backtest-tradingview',
        number: '03',
        heading: '3. Cách backtest bằng Bar Replay trên TradingView',
        paragraphs: [
          'Bật chế độ Bar Replay (Thanh phát lại) trên TradingView, cắt biểu đồ lùi về thời điểm cách đây 12–24 tháng. Nhấn tổ hợp phím Shift + Mũi tên phải để cho từng cây nến xuất hiện giống hệt lúc thị trường chạy thật.',
          'Mỗi khi đủ bộ 4 điều kiện, dùng công cụ Long/Short Position vẽ ngay điểm Entry, Stop Loss, Take Profit trước khi bấm chạy nến tiếp theo. Ghi đầy đủ ngày giờ, cặp tiền, kết quả tính theo đơn vị R (+2R hoặc -1R) và chụp ảnh màn hình lưu vào nhật ký.',
        ],
        callout: {
          title: 'Quy tắc cỡ mẫu tối thiểu',
          text: 'Một đợt backtest có ý nghĩa thống kê cần ít nhất 100 lệnh liên tiếp trải qua cả giai đoạn thị trường có xu hướng mạnh lẫn giai đoạn đi ngang (sideway).',
        },
      },
      {
        id: '4-doc-ket-qua-va-bay-can-tranh',
        number: '04',
        heading: '4. Đọc chỉ số kết quả & 3 bẫy backtest phổ biến',
        paragraphs: [
          'Đừng chỉ nhìn vào tỷ lệ thắng (Winrate). Một chiến lược Winrate 40% nhưng tỷ lệ lãi/lỗ trung bình 2.5R vẫn mang lại kỳ vọng dương rất tốt: (0.4 × 2.5R) - (0.6 × 1R) = +0.40R mỗi lệnh.',
        ],
        bullets: [
          'Profit Factor (Tổng lãi gộp ÷ Tổng lỗ gộp): Nên đạt từ 1.4 trở lên sau khi đã trừ phí spread & commission.',
          'Max Drawdown (Chuỗi sụt giảm tối đa): Giúp bạn biết chuỗi thua dài nhất (ví dụ 7 lệnh thua liên tiếp = -7%) để chuẩn bị tâm lý.',
          'Tránh Curve-fitting: Đừng chỉnh thông số RSI từ 14 sang 17 chỉ để né 2 lệnh thua trong quá khứ — thông số đó sẽ gãy ngay trên thị trường thật.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Backtest bao nhiêu lệnh là đủ để đánh giá chiến lược?',
        a: 'Tối thiểu 100 lệnh trên cùng một cặp tiền và cùng khung thời gian. Dưới 30 lệnh, kết quả chịu ảnh hưởng rất lớn của may rủi ngẫu nhiên.',
      },
      {
        q: 'Sau khi backtest có lãi thì vào tiền thật ngay được chưa?',
        a: 'Chưa. Bạn nên chạy Forward Test (giao dịch thời gian thực trên tài khoản Demo hoặc Cent) thêm ít nhất 30–50 lệnh để kiểm tra độ trễ khớp lệnh, phí spread thực tế và khả năng giữ kỷ luật tâm lý.',
      },
    ],
    sources: [
      { title: '17 CFR § 4.41 - Hypothetical performance results disclaimer', org: 'CFTC (U.S. Commodity Futures Trading Commission)', url: 'https://www.ecfr.gov' },
      { title: 'Bar Replay Documentation & Historical Data Limits', org: 'TradingView Help Center', url: 'https://www.tradingview.com' },
      { title: 'Strategy Tester & Real Ticks Modeling in MetaTrader 5', org: 'MetaQuotes Official Docs', url: 'https://www.metatrader5.com' },
    ],
  },
  {
    slug: 'bos-choch-la-gi',
    title: 'BOS và CHoCH là gì? Cách đọc cấu trúc thị trường trong SMC',
    excerpt:
      'Phân biệt Break of Structure (BOS - tiếp diễn xu hướng) và Change of Character (CHoCH - tín hiệu đảo chiều đầu tiên) kèm cách lọc tín hiệu nhiễu.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 11,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 4,
    starterOrder: 2,
    visualType: 'smc',
    sections: [
      {
        id: '1-bos-la-gi',
        number: '01',
        heading: '1. BOS (Break of Structure) là gì?',
        paragraphs: [
          'Trong phương pháp Smart Money Concepts (SMC), BOS (Break of Structure — Phá vỡ cấu trúc) xảy ra khi giá đóng cửa vượt qua đỉnh cao hơn gần nhất (Higher High) trong xu hướng tăng, hoặc phá qua đáy thấp hơn gần nhất (Lower Low) trong xu hướng giảm.',
          'BOS xác nhận dòng tiền lớn vẫn đang đẩy giá đi tiếp theo xu hướng hiện tại. Sau một nhịp BOS hợp lệ bằng thân nến đóng cửa, vùng Order Block hoặc vùng Cầu tạo ra cú đẩy đó trở thành điểm chờ hồi mua tiềm năng.',
        ],
      },
      {
        id: '2-choch-la-gi',
        number: '02',
        heading: '2. CHoCH (Change of Character) khác BOS ở điểm nào?',
        paragraphs: [
          'Nếu BOS là tín hiệu tiếp diễn xu hướng, thì CHoCH (Change of Character — Thay đổi tính chất) là dấu hiệu cảnh báo sớm đầu tiên cho thấy xu hướng hiện tại có khả năng đảo chiều.',
        ],
        table: {
          headers: ['Tiêu chí', 'BOS (Break of Structure)', 'CHoCH (Change of Character)'],
          rows: [
            ['Vai trò chính', 'Xác nhận xu hướng hiện tại tiếp diễn', 'Cảnh báo xu hướng cũ suy yếu và có thể đảo chiều'],
            ['Vị trí xuất hiện', 'Xuyên suốt dọc theo sóng đẩy của xu hướng', 'Thường xuất hiện khi giá chạm vùng POI khung thời gian lớn (H4/D1)'],
            ['Cách xác nhận chuẩn', 'Thân nến đóng cửa rõ ràng vượt đỉnh/đáy cấu trúc', 'Phá vỡ đáy bảo vệ đỉnh cao nhất (trong sóng tăng) hoặc ngược lại'],
          ],
        },
      },
      {
        id: '3-cach-loc-choch-gia',
        number: '03',
        heading: '3. Cách tránh bẫy CHoCH giả trên khung thời gian nhỏ',
        paragraphs: [
          'Sai lầm lớn nhất của người mới học SMC là nhìn khung M5 thấy bất kỳ cú phá đáy nhỏ nào cũng tưởng là CHoCH đảo chiều rồi nhảy vào bắt đỉnh ngược xu hướng H4.',
        ],
        bullets: [
          'Chỉ tìm CHoCH khung nhỏ (M15/H1) sau khi giá đã chạm vào vùng Cung/Cầu hoặc thanh khoản quan trọng của khung lớn (H4/D1).',
          'Ưu tiên những cú CHoCH có nến phá vỡ mạnh tạo khoảng trống mất cân bằng giá (FVG - Fair Value Gap).',
          'Phân biệt rõ râu nến quét thanh khoản (Liquidity Sweep) với thân nến đóng cửa phá cấu trúc thật.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Râu nến vượt qua đỉnh cũ nhưng thân nến đóng bên dưới có tính là BOS không?',
        a: 'Đa số hệ thống SMC chặt chẽ không tính râu nến là BOS mà xem đó là pha quét thanh khoản (Liquidity Grab/Sweep). Cú phá vỡ bằng thân nến đóng cửa có độ tin cậy cao hơn nhiều.',
      },
    ],
  },
  {
    slug: 'xm-nen-tang-giao-dich-da-tai-san',
    title: 'Cẩm nang toàn diện về nền tảng giao dịch đa tài sản XM',
    excerpt:
      'Tổng quan hệ sinh thái hơn 1.400 sản phẩm của XM, so sánh tài khoản Ultra Low miễn phí commission, nền tảng XM App và các chương trình ưu đãi cho trader.',
    categorySlug: 'tin-doi-tac',
    categoryName: 'Tin đối tác',
    date: '7 tháng 12, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Chuyên mục Đối tác',
    sourcesCount: 3,
    sponsored: true,
    visualType: 'plan',
    sections: [
      {
        id: '1-tong-quan-xm',
        number: '01',
        heading: '1. Hệ sinh thái hơn 1.400 sản phẩm trên một tài khoản',
        paragraphs: [
          'Ra mắt từ năm 2009, XM phục vụ hơn 10 triệu khách hàng tại 190 quốc gia với hệ thống giấy phép từ ASIC (Úc), CySEC (Đảo Síp) và DFSA. Trên một tài khoản MT5 hoặc XM App, nhà đầu tư có thể tiếp cận hơn 55 cặp tiền Forex, Vàng, Dầu, chỉ số chứng khoán Mỹ/Âu và hơn 1.300 mã cổ phiếu CFD.',
        ],
      },
      {
        id: '2-tai-khoan-ultra-low',
        number: '02',
        heading: '2. Điểm nổi bật của tài khoản XM Ultra Low',
        paragraphs: [
          'Tài khoản Ultra Low được thiết kế cho trader muốn giữ cấu trúc phí đơn giản: spread trên các cặp chính bắt đầu từ 0.6 pip, không thu phí hoa hồng (0$ commission), miễn phí qua đêm (Swap-free) cho nhiều sản phẩm chủ lực và vốn nạp tối thiểu chỉ từ 5 USD.',
        ],
      },
    ],
  },
  {
    slug: 'breakout-la-gi',
    title: 'Breakout là gì? Cách phân biệt phá vỡ thật và phá vỡ giả',
    excerpt:
      'Cách giao dịch khi giá bứt phá khỏi vùng tích lũy: 4 dấu hiệu nhận diện False Breakout (bẫy bò/bẫy gấu) và chiến lược chờ Retest an toàn.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 8,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'Founder TAKEPROFIT',
    sourcesCount: 4,
    starterOrder: 3,
    visualType: 'breakout',
    sections: [
      {
        id: '1-breakout-la-gi',
        number: '01',
        heading: '1. Breakout (Phá vỡ) diễn ra như thế nào?',
        paragraphs: [
          'Breakout xảy ra khi giá đóng cửa vượt lên trên vùng kháng cự hoặc xuyên thủng vùng hỗ trợ sau một giai đoạn nén giá tích lũy. Giai đoạn tích lũy càng dài và biên độ nén càng chặt thì lực bứt phá sau đó thường càng mạnh.',
        ],
      },
      {
        id: '2-phan-biet-pha-vo-gia',
        number: '02',
        heading: '2. 3 dấu hiệu cảnh báo Phá vỡ giả (False Breakout)',
        paragraphs: [
          'Thị trường dành tới 60–70% thời gian đi ngang, nên rất nhiều cú vượt đỉnh chỉ là pha quét Stop Loss của phe bán trước khi quay đầu giảm mạnh.',
        ],
        bullets: [
          'Giá lao một mạch từ xa tới thẳng kháng cự mà không có nhịp nén tích lũy (Build-up) sát biên.',
          'Nến phá vỡ để lại râu trên rất dài và đóng cửa lùi ngược vào bên trong vùng đi ngang.',
          'Khối lượng giao dịch (trên cổ phiếu/crypto/futures) sụt giảm yếu ớt trong lúc giá vượt đỉnh.',
        ],
      },
    ],
  },
  {
    slug: 'ea-forex-la-gi',
    title: 'EA forex là gì? Cách cài, cách chọn và rủi ro của robot giao dịch',
    excerpt:
      'Hiểu đúng bản chất robot giao dịch tự động (Expert Advisor) trên MT4/MT5: phân biệt EA theo xu hướng với EA gồng lỗ Martingale dễ cháy tài khoản.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 5,
    visualType: 'ea',
    sections: [
      {
        id: '1-ea-la-gi',
        number: '01',
        heading: '1. EA (Expert Advisor) vận hành ra sao trên MT4/MT5?',
        paragraphs: [
          'EA (Expert Advisor) là chương trình viết bằng ngôn ngữ MQL4 hoặc MQL5 chạy trực tiếp trên phần mềm MetaTrader. Khi được gắn vào biểu đồ và treo trên máy chủ ảo VPS 24/5, EA tự động kiểm tra điều kiện kỹ thuật để mở lệnh, đặt Stop Loss, dời Trailing Stop và đóng lệnh không bị chi phối bởi cảm xúc.',
        ],
      },
      {
        id: '2-canh-giac-ea-martingale',
        number: '02',
        heading: '2. Cảnh giác với robot cam kết lãi đều 10–20%/tháng bằng Martingale',
        paragraphs: [
          '90% robot bán tràn lan với biểu đồ đường cong lãi thẳng tắp đều dùng thuật toán nhồi lệnh gấp thếp (Grid / Martingale) không đặt Stop Loss. Chúng thắng liên tục trong thị trường đi ngang nhưng chỉ cần một cơn sóng đơn biên 300–500 pip của Vàng là toàn bộ tài khoản bốc hơi về 0.',
        ],
        callout: {
          title: 'Cách kiểm tra một EA trước khi dùng',
          text: 'Luôn yêu cầu link tài khoản Myfxbook hoặc MQL5 Signal tài khoản Live đã chạy tối thiểu 6–12 tháng và kiểm tra đường Equity (vốn thực) xem có thường xuyên tụt sâu dưới đường Balance hay không.',
        },
      },
    ],
  },
  {
    slug: 'gio-giao-dich-vang',
    title: 'Giờ giao dịch vàng thế giới theo giờ Việt Nam 2026',
    excerpt:
      'Khung giờ mở cửa các phiên Á, Âu, Mỹ của XAU/USD theo giờ mùa Hè và mùa Đông Việt Nam; khung giờ thanh khoản cao nhất và giờ nghỉ rạng sáng cần lưu ý.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 7,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 4,
    visualType: 'gold',
    sections: [
      {
        id: '1-khung-gio-xauusd',
        number: '01',
        heading: '1. Lịch mở cửa thị trường Vàng (XAU/USD) theo giờ Việt Nam',
        paragraphs: [
          'Vàng giao ngay (XAU/USD) giao dịch liên tục từ sáng sớm Thứ Hai đến rạng sáng Thứ Bảy, nghỉ giải lao kỹ thuật 60 phút mỗi ngày để các ngân hàng thanh toán bù trừ và tính phí qua đêm (Swap).',
        ],
        table: {
          headers: ['Phiên giao dịch', 'Mùa Hè (Tháng 3 – Tháng 11)', 'Mùa Đông (Tháng 11 – Tháng 3)', 'Đặc điểm biến động Vàng'],
          rows: [
            ['Phiên Á (Tokyo/Singapore)', '05:00 – 14:00', '06:00 – 15:00', 'Biên độ vừa phải (8–15 USD), hay tạo vùng thanh khoản đầu ngày'],
            ['Phiên Âu (London)', '14:00 – 23:00', '15:00 – 00:00', 'Thanh khoản tăng mạnh, thường bắt đầu sóng xu hướng trong ngày'],
            ['Phiên Mỹ (New York)', '19:00 – 04:00 sáng', '20:00 – 05:00 sáng', 'Biến động mạnh nhất, tập trung công bố CPI, Non-Farm, FOMC'],
            ['Giờ giao thoa Âu – Mỹ', '19:00 – 23:00', '20:00 – 00:00', 'Thanh khoản đỉnh điểm, spread sát nhất, biên độ có thể đạt 30–60 USD'],
          ],
        },
      },
      {
        id: '2-luu-y-gio-nghi',
        number: '02',
        heading: '2. Tránh giao dịch vào 1 giờ sát thời điểm đóng/mở phiên rạng sáng',
        paragraphs: [
          'Từ 04:00 – 06:00 sáng giờ Việt Nam là lúc thị trường chuyển giao ngày giao dịch. Thanh khoản liên ngân hàng rút cạn khiến Spread trên XAU/USD giãn rộng gấp 3–5 lần bình thường, rất dễ quét dính Stop Loss dù giá không biến động mạnh.',
        ],
      },
    ],
  },
  {
    slug: 'ke-hoach-giao-dich',
    title: 'Kế hoạch giao dịch (trading plan) là gì? Cách lập và mẫu kế hoạch',
    excerpt:
      '7 thành phần bắt buộc phải có trong một bản Trading Plan thực chiến giúp bạn biết chính xác hôm nay giao dịch cặp nào, chờ setup gì và khi nào ngừng tay.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 12,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 4,
    starterOrder: 4,
    visualType: 'plan',
    sections: [
      {
        id: '1-7-thanh-phan-trading-plan',
        number: '01',
        heading: '1. 7 mục cốt lõi của một Kế hoạch giao dịch chuẩn',
        paragraphs: [
          'Kế hoạch giao dịch là bản hợp đồng bạn ký với chính mình lúc đầu óc tỉnh táo nhất, để khi thị trường giật mạnh bạn chỉ việc chiếu theo checklist mà hành động thay vì ứng biến theo cảm xúc.',
        ],
        bullets: [
          '1. Danh mục theo dõi: Tối đa 2–3 sản phẩm bạn hiểu rõ tính nết nhất (ví dụ: EUR/USD, XAU/USD).',
          '2. Khung giờ ngồi máy: Ví dụ chỉ canh lệnh từ 14:00–17:00 và 19:30–22:00 giờ Việt Nam.',
          '3. Thiết lập vào lệnh (Setup A+): Định nghĩa rõ bối cảnh khung H4 và tín hiệu xác nhận khung M15/H1.',
          '4. Quy tắc khối lượng & rủi ro: Rủi ro cố định 0.5%–1% mỗi lệnh; thua 2 lệnh trong ngày lập tức tắt máy.',
          '5. Quy tắc quản lý lệnh đang chạy: Khi nào dời SL về hòa vốn, chốt lời từng phần hay giữ tới 2R/3R.',
          '6. Lọc tin tức đỏ: Không mở lệnh mới trong vòng 15–30 phút trước tin CPI, FOMC, NFP.',
          '7. Quy trình cuối tuần: Chấm điểm tuân thủ kế hoạch vào sáng Chủ Nhật.',
        ],
      },
    ],
  },
  {
    slug: 'nhat-ky-giao-dich',
    title: 'Nhật ký giao dịch là gì? Cách ghi nhật ký trade và mẫu Excel miễn phí',
    excerpt:
      'Vì sao ghi lại cảm xúc và ảnh chụp biểu đồ trước/sau mỗi lệnh giúp bạn tìm ra lỗ hổng làm rò rỉ tiền nhanh hơn bất kỳ khóa học đắt tiền nào.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    visualType: 'journal',
    sections: [
      {
        id: '1-ghi-gi-trong-nhat-ky',
        number: '01',
        heading: '1. Đừng chỉ ghi con số lời lỗ — hãy ghi cả lý do và sai phạm',
        paragraphs: [
          'Lịch sử tài khoản trên MT5 đã tự lưu giá vào, giá ra và số tiền lãi lỗ. Thứ MT5 không lưu được là: lệnh đó có nằm trong Trading Plan không, hay là lệnh FOMO đuổi giá? Sau 50 lệnh, chỉ cần lọc bỏ riêng cột "Lệnh ngoài kế hoạch", rất nhiều trader bất ngờ khi thấy hệ thống gốc của họ vốn dĩ đã có lãi!',
        ],
      },
    ],
  },
  {
    slug: 'phan-ky-la-gi',
    title: 'Phân kỳ là gì? Phân kỳ thường, phân kỳ ẩn với RSI và MACD',
    excerpt:
      'Cách kết hợp tín hiệu Phân kỳ (Divergence) của động lượng RSI/MACD tại vùng hỗ trợ kháng cự khung lớn để bắt nhịp đảo chiều và tiếp diễn xu hướng.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 7,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'Founder TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'divergence',
    sections: [
      {
        id: '1-phan-ky-thuong-va-an',
        number: '01',
        heading: '1. Phân biệt Phân kỳ thường và Phân kỳ kín (ẩn)',
        paragraphs: [
          'Phân kỳ xuất hiện khi hướng đi của đỉnh/đáy giá lệch pha với đỉnh/đáy của chỉ báo động lượng (RSI hoặc MACD Histogram), phản ánh xung lực đẩy giá đang cạn dần.',
        ],
        table: {
          headers: ['Loại phân kỳ', 'Dấu hiệu trên Giá', 'Dấu hiệu trên RSI/MACD', 'Ý nghĩa giao dịch'],
          rows: [
            ['Phân kỳ thường tăng', 'Giá tạo đáy sau thấp hơn đáy trước', 'RSI tạo đáy sau cao hơn đáy trước', 'Đà bán suy yếu — cảnh báo đảo chiều tăng'],
            ['Phân kỳ thường giảm', 'Giá tạo đỉnh sau cao hơn đỉnh trước', 'RSI tạo đỉnh sau thấp hơn đỉnh trước', 'Đà mua suy yếu — cảnh báo đảo chiều giảm'],
            ['Phân kỳ ẩn tăng', 'Giá tạo đáy sau cao hơn đáy trước', 'RSI tạo đáy sau thấp hơn đáy trước', 'Tiếp diễn xu hướng tăng sau nhịp hồi'],
            ['Phân kỳ ẩn giảm', 'Giá tạo đỉnh sau thấp hơn đỉnh trước', 'RSI tạo đỉnh sau cao hơn đỉnh trước', 'Tiếp diễn xu hướng giảm sau nhịp hồi'],
          ],
        },
      },
    ],
  },
  {
    slug: 'quan-ly-von-khi-thi-quy',
    title: 'Quản lý vốn khi thi quỹ: không vi phạm lỗ ngày, lỗ tổng',
    excerpt:
      'Công thức chia rủi ro 0.25%–0.5% mỗi lệnh để vượt qua bài thi quỹ cấp vốn (Prop Firm) có giới hạn Max Daily Loss 5% và Max Overall Drawdown 10%.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 9,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'propfirm',
    sections: [
      {
        id: '1-vi-sao-1-phan-tram-la-qua-lon-khi-thi-quy',
        number: '01',
        heading: '1. Vì sao rủi ro 1–2%/lệnh trên tài khoản cá nhân lại dễ trượt quỹ?',
        paragraphs: [
          'Trên tài khoản quỹ 100.000 USD, giới hạn sụt giảm tối đa chỉ là 10% (10.000 USD). Tức là "số vốn chịu rủi ro thật sự" của bạn chỉ là 10.000 USD chứ không phải 100.000 USD. Nếu bạn cược 1% (= 1.000 USD) mỗi lệnh, thực chất bạn đang cược tới 10% hạn mức thua cho phép!',
          'Mức rủi ro bền vững khi thi và cầm quỹ Live là 0.25% – 0.5% mỗi lệnh, kết hợp giới hạn cứng tự ngắt ngày ở mức -1.5% để không bao giờ chạm vạch đỏ 5% Daily Drawdown.',
        ],
      },
    ],
  },
  {
    slug: 'quet-thanh-khoan-la-gi',
    title: 'Quét thanh khoản là gì? Liquidity trong SMC và cách giao dịch',
    excerpt:
      'Vì sao giá thường xuyên xuyên thủng hỗ trợ để cắn Stop Loss của bạn rồi mới bật tăng đúng hướng bạn phân tích? Cách biến vùng thanh khoản thành lợi thế.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 9,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'liquidity',
    sections: [
      {
        id: '1-thanh-khoan-nam-o-dau',
        number: '01',
        heading: '1. Đám đông đặt lệnh dừng lỗ ở đâu, thanh khoản nằm ở đó',
        paragraphs: [
          'Để một tổ chức tài chính mua gom khối lượng hàng trăm triệu USD mà không tự đẩy giá trượt vọt lên cao, họ cần một lượng lệnh Bán đối ứng khổng lồ. Nguồn lệnh Bán dồi dào nhất chính là chùm Stop Loss của phe Mua đặt ngay dưới các vùng hai đáy bằng nhau (Equal Lows) hoặc đường trendline rõ ràng.',
        ],
      },
    ],
  },
  {
    slug: 'tai-khoan-demo-la-gi',
    title: 'Tài khoản demo là gì? Cách mở và tập trade demo hiệu quả',
    excerpt:
      'Cách thiết lập số vốn Demo sát với vốn thật dự kiến để rèn phản xạ đặt lệnh và kiểm nghiệm hệ thống không biến thành thói quen đánh bạc.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Khóa học Forex cho người mới',
    date: '16 tháng 10, 2026',
    readMinutes: 7,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    visualType: 'demo',
    sections: [
      {
        id: '1-sai-lam-khi-tap-demo',
        number: '01',
        heading: '1. Đừng mở tài khoản Demo 100.000 USD nếu bạn định nạp 500 USD',
        paragraphs: [
          'Tài khoản Demo lấy dữ liệu báo giá thời gian thực từ máy chủ sàn nhưng sử dụng tiền ảo. Hãy chỉnh số dư Demo đúng bằng số tiền thật bạn dự định bắt đầu (ví dụ 500 USD hoặc 1.000 USD) để quen với việc tính khối lượng 0.01 – 0.05 lot chuẩn xác.',
        ],
      },
    ],
  },
  {
    slug: 'vung-cung-cau-la-gi',
    title: 'Vùng cung cầu là gì? Cách vẽ và giao dịch vùng supply demand',
    excerpt:
      '4 mô hình vùng Cung Cầu kinh điển (RBR, DBD, DBR, RBD) và tiêu chí chấm điểm độ mạnh của một vùng mất cân bằng cung cầu.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Kiến thức Forex',
    date: '16 tháng 10, 2026',
    readMinutes: 10,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'Founder TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'supply',
    sections: [
      {
        id: '1-4-mo-hinh-cung-cau',
        number: '01',
        heading: '1. Nhận diện vùng Base và nến thoát ly mạnh (ERC)',
        paragraphs: [
          'Vùng Cung (Supply) hoặc vùng Cầu (Demand) chất lượng cao là vùng tích lũy ngắn (1–4 cây nến thân nhỏ) ngay trước một nhịp bứt phá dứt khoát bằng các cây nến thân dài phá vỡ cấu trúc gần nhất. Chỉ ưu tiên giao dịch lần chạm lại đầu tiên (Fresh Zone).',
        ],
      },
    ],
  },
  // Chuyện Trading
  {
    slug: 'nen-trade-quy-hay-tai-khoan-ca-nhan',
    title: 'Nên trade quỹ hay tài khoản cá nhân? So sánh từ góc nhìn thực tế',
    excerpt:
      'Phân tích thẳng thắn ưu nhược điểm giữa việc bỏ 500$ thi quỹ 100K$ với tự giao dịch tài khoản cá nhân: áp lực drawdown, rủi ro pháp lý quỹ và tâm lý rút tiền.',
    categorySlug: 'bai-viet',
    categoryName: 'Chuyện Trading',
    date: '19 tháng 8, 2025',
    readMinutes: 11,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'propfirm',
    sections: [
      {
        id: '1-goc-nhin-thuc-te',
        number: '01',
        heading: '1. Quỹ cấp vốn là đòn bẩy vốn tuyệt vời, nhưng không dành cho người chưa có hệ thống lãi đều',
        paragraphs: [
          'Nếu bạn chưa thể giữ tài khoản cá nhân 500 USD tăng trưởng ổn định trong 3–6 tháng, việc mua gói thi quỹ chỉ khiến bạn mất tiền phí thi liên tục. Ngược lại, khi đã có hệ thống kiểm soát sụt giảm dưới 5%, trích một phần lợi nhuận từ quỹ về bồi đắp sang tài khoản cá nhân chính là lộ trình khôn ngoan nhất.',
        ],
      },
    ],
  },
  {
    slug: 'vi-sao-lai-100-thi-be-teo-ma-mat-100-thi-dau-the',
    title: 'Vì sao lãi 100$ thì bé tẹo mà mất 100$ thì đau thế?',
    excerpt:
      'Hiệu ứng Ác cảm mất mát (Loss Aversion) của giải Nobel Kinh tế Daniel Kahneman giải thích vì sao trader luôn chốt lời non ở +20$ nhưng gồng lỗ tới -200$.',
    categorySlug: 'bai-viet',
    categoryName: 'Chuyện Trading',
    date: '13 tháng 5, 2025',
    readMinutes: 8,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'Founder TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'psychology',
    sections: [
      {
        id: '1-loss-aversion',
        number: '01',
        heading: '1. Nỗi đau mất 100 USD lớn gấp 2–2.5 lần niềm vui kiếm được 100 USD',
        paragraphs: [
          'Theo Lý thuyết Triển vọng (Prospect Theory) của Daniel Kahneman và Amos Tversky, não bộ con người tiến hóa để ưu tiên né tránh mất mát. Khi lệnh đang xanh +30$, ta sợ thị trường "lấy lại" nên vội chốt ngay; nhưng khi lệnh âm -100$, cắt lỗ đồng nghĩa biến nỗi đau thành thật nên ta chọn tháo Stop Loss để nuôi hy vọng giá quay về bờ.',
          'Giải pháp duy nhất là chuyển màn hình MT5 từ hiển thị tiền USD sang hiển thị theo điểm (Points) hoặc phần trăm R, và đặt sẵn SL/TP ngay giây phút mở lệnh.',
        ],
      },
    ],
  },
  {
    slug: 'dep-dat-muc-tieu-theo-ngay-di',
    title: 'Dẹp "đặt mục tiêu lợi nhuận theo ngày" đi!',
    excerpt:
      'Đặt KPI "mỗi ngày kiếm 50$" biến bạn thành con tin của những ngày thị trường đi ngang không có tín hiệu, ép bạn tự bịa ra lệnh để đủ chỉ tiêu.',
    categorySlug: 'bai-viet',
    categoryName: 'Chuyện Trading',
    date: '8 tháng 3, 2025',
    readMinutes: 7,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 2,
    visualType: 'psychology',
    sections: [
      {
        id: '1-thi-truong-khong-tra-luong-theo-ngay',
        number: '01',
        heading: '1. Thị trường trả thưởng theo cơ hội, không trả lương công nhật',
        paragraphs: [
          'Có những tuần thị trường chạy xu hướng mượt mà cho bạn +6R chỉ trong 2 ngày, nhưng cũng có cả tuần giá đi ngang nhiễu loạn không có lấy một setup đạt chuẩn. Hãy thay mục tiêu kết quả ("kiếm 50$/ngày") bằng mục tiêu quy trình ("100% lệnh vào tuần này đều đúng đủ 4 gạch đầu dòng trong Trading Plan").',
        ],
      },
    ],
  },
  {
    slug: 'toi-bi-quy-funding-traders-tu-choi-tai-khoan-100k',
    title: 'Tôi bị quỹ Funding Traders từ chối tài khoản 100K$ & bài học rút ra',
    excerpt:
      'Câu chuyện thực tế khi vượt qua 2 vòng thi quỹ 100.000 USD nhưng bị từ chối cấp tài khoản Live vì điều khoản ẩn "Consistency Rule" và rủi ro chọn sai quỹ nhỏ.',
    categorySlug: 'bai-viet',
    categoryName: 'Chuyện Trading',
    date: '20 tháng 1, 2025',
    readMinutes: 10,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 2,
    visualType: 'propfirm',
    sections: [
      {
        id: '1-bai-hoc-chon-quy',
        number: '01',
        heading: '1. 3 bài học xương máu khi chọn Prop Firm',
        paragraphs: [
          'Đừng ham phí thi siêu rẻ hoặc mã giảm giá 50–70% từ các quỹ mới mở vài tháng. Hãy đọc kỹ mục Prohibited Strategies (Chiến lược bị cấm), giới hạn giữ lệnh qua tin tức, quy tắc đồng nhất khối lượng lot và chỉ phân bổ thời gian cho những quỹ có lịch sử chi trả minh bạch lâu năm.',
        ],
      },
    ],
  },
  // Đánh giá sàn theo giấy phép
  {
    slug: 'top-san-forex-o-nhat',
    title: 'Sàn forex ở Nhật có giấy phép FSA: quy định và lưu ý cho trader Việt',
    excerpt:
      'Tìm hiểu chuẩn giám sát khắt khe của Cơ quan Dịch vụ Tài chính Nhật Bản (JFSA): giới hạn đòn bẩy 1:25, tách biệt quỹ tín thác ngân hàng và các sàn tiêu biểu.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Đánh giá sàn Forex',
    date: '28 tháng 2, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 4,
    visualType: 'regulator',
    sections: [
      {
        id: '1-giay-phep-jfsa',
        number: '01',
        heading: '1. Giấy phép FSA Nhật Bản (JFSA) bảo vệ nhà đầu tư như thế nào?',
        paragraphs: [
          'Nhật Bản là thị trường giao dịch Forex bán lẻ có doanh số lớn bậc nhất thế giới (cụm từ "Bà nội trợ Watanabe" ra đời từ đây). JFSA bắt buộc mọi sàn phải gửi 100% tiền ký quỹ của khách hàng vào quỹ tín thác độc lập (Trust Bank) và giới hạn đòn bẩy tối đa ở mức 1:25 đối với cư dân Nhật. Các tập đoàn sở hữu pháp nhân JFSA như IG, OANDA, Saxo Bank, AvaTrade đều có tiềm lực tài chính cực mạnh.',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-dao-sip',
    title: 'Top 6 sàn Forex đảo Síp có giấy phép CySEC UY TÍN nhất 2026',
    excerpt:
      'Cơ chế Quỹ bồi thường nhà đầu tư ICF tối đa 20.000 EUR của CySEC (thuộc khung MiFID II châu Âu) và danh sách các sàn được cấp phép thật.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Đánh giá sàn Forex',
    date: '26 tháng 2, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 5,
    visualType: 'regulator',
    sections: [
      {
        id: '1-cysec-la-gi',
        number: '01',
        heading: '1. Vì sao hầu hết các sàn lớn tại châu Âu đều đặt trụ sở tại Đảo Síp (CySEC)?',
        paragraphs: [
          'Cộng hòa Síp là thành viên Liên minh Châu Âu (EU), nên giấy phép CySEC tuân thủ hoàn toàn chỉ thị tài chính MiFID II toàn khối EU. Các sàn có giấy phép CySEC tiêu biểu gồm IC Markets, Exness, XM, Tickmill, FP Markets, FxPro.',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-o-anh',
    title: 'Top 4 sàn Forex ở Anh có giấy phép FCA UY TÍN nhất 2026',
    excerpt:
      'FCA (Financial Conduct Authority - Vương quốc Anh) là tiêu chuẩn vàng trong ngành tài chính với chương trình bảo hiểm FSCS lên đến 85.000 Bảng Anh.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Đánh giá sàn Forex',
    date: '25 tháng 2, 2026',
    readMinutes: 11,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 5,
    starterOrder: 1,
    visualType: 'regulator',
    sections: [
      {
        id: '1-fca-tieu-chuan-vang',
        number: '01',
        heading: '1. Cách tra cứu giấy phép FCA trên register.fca.org.uk',
        paragraphs: [
          'Mỗi công ty được FCA cấp phép đều có mã FRN 6 chữ số trên trang register.fca.org.uk. Hãy kiểm tra mục "Permissions" phải là "Authorised" (không phải Appointed Representative hay EEA Authorised cũ) và đối chiếu chính xác website được đăng ký để tránh sàn mạo danh (Clone Firm). Top sàn có pháp nhân FCA nổi bật: IG, Pepperstone, Tickmill, Exness (UK).',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-o-my',
    title: 'Top sàn Forex ở Mỹ có giấy phép NFA & CFTC UY TÍN nhất 2026',
    excerpt:
      'Yêu cầu vốn ròng tối thiểu 20 triệu USD của NFA/CFTC khiến cả nước Mỹ chỉ còn chưa đầy 10 sàn đủ tiêu chuẩn hoạt động hợp pháp.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Đánh giá sàn Forex',
    date: '25 tháng 2, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 4,
    visualType: 'regulator',
    sections: [
      {
        id: '1-nfa-cftc',
        number: '01',
        heading: '1. Giấy phép khắc nghiệt nhất hành tinh: vốn điều lệ ròng trên 20 triệu USD',
        paragraphs: [
          'Sau đạo luật Dodd-Frank, NFA và CFTC yêu cầu các nhà môi giới ngoại hối bán lẻ (RFED) phải duy trì vốn khả dụng ròng tối thiểu 20 triệu USD và báo cáo thanh khoản hàng tuần. Những cái tên hiếm hoi trụ vững tại Mỹ gồm Interactive Brokers, OANDA, IG US và Forex.com.',
        ],
      },
    ],
  },
  // Khóa học cho người mới
  {
    slug: 'lich-kinh-te-la-gi',
    title: 'Lịch kinh tế là gì? Cách đọc & Áp dụng HIỆU QUẢ trong giao dịch!',
    excerpt:
      'Hướng dẫn lọc tin tức mức độ quan trọng cao (3 sao / màu đỏ), đọc 3 cột Actual – Forecast – Previous và tránh trượt giá khi ra tin.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Khóa học Forex cho người mới',
    date: '16 tháng 5, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    starterOrder: 1,
    visualType: 'macro',
    sections: [
      {
        id: '1-3-con-so-lich-kinh-te',
        number: '01',
        heading: '1. Hiểu đúng 3 cột Previous, Forecast và Actual',
        paragraphs: [
          'Thị trường tài chính luôn phản ánh kỳ vọng trước vào giá. Vì vậy, đồng USD tăng hay giảm mạnh khi ra tin phụ thuộc vào độ chênh lệch bất ngờ giữa con số Thực tế (Actual) so với Dự báo đồng thuận (Forecast), chứ không chỉ so với kỳ trước (Previous).',
        ],
      },
    ],
  },
  {
    slug: 'webtrader-la-gi',
    title: 'WebTrader là gì? Cách sử dụng WebTrader CHI TIẾT nhất',
    excerpt:
      'Giao dịch trực tiếp trên trình duyệt Chrome/Safari không cần cài đặt phần mềm: ưu nhược điểm của MT5 WebTerminal và khi nào nên dùng bản Desktop.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Khóa học Forex cho người mới',
    date: '16 tháng 5, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    starterOrder: 2,
    visualType: 'demo',
    sections: [
      {
        id: '1-webtrader-vs-desktop',
        number: '01',
        heading: '1. Khi nào nên dùng WebTrader và khi nào cần cài MT5 Desktop?',
        paragraphs: [
          'WebTrader chạy ngay trên trình duyệt bằng HTML5, cực tiện cho người dùng MacBook, Linux hoặc máy tính văn phòng không cho cài file .exe. Tuy nhiên, nếu bạn cần chạy chỉ báo tùy chỉnh (Custom Indicator) hoặc robot EA tự động, bạn bắt buộc phải dùng bản MT4/MT5 Desktop trên Windows/VPS.',
        ],
      },
    ],
  },
  {
    slug: 'cap-tien-te-trong-forex-la-gi',
    title: 'Cặp tiền tệ là gì? Đặc điểm & Ý nghĩa cặp tiền tệ chính trong Forex',
    excerpt:
      'Phân biệt Đồng tiền yết giá (Base Currency) và Đồng tiền định giá (Quote Currency); vì sao người mới chỉ nên tập trung vào 7 cặp tiền chính (Majors).',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Khóa học Forex cho người mới',
    date: '15 tháng 5, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    starterOrder: 3,
    visualType: 'macro',
    sections: [
      {
        id: '1-7-cap-tien-chinh',
        number: '01',
        heading: '1. 7 cặp tiền chính (Major Pairs) có thanh khoản lớn nhất thế giới',
        paragraphs: [
          'Trong báo giá EUR/USD = 1.0850, đồng đứng trước (EUR) là đồng yết giá, đồng đứng sau (USD) là đồng định giá — nghĩa là 1 Euro đổi được 1.0850 Đô la Mỹ. 7 cặp tiền chính có mặt USD (EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD) chiếm hơn 75% thanh khoản toàn cầu và có phí spread thấp nhất.',
        ],
      },
    ],
  },
  {
    slug: 'cpi-la-gi',
    title: 'CPI là gì? Bật mí TẤT TẦN TẬT về chỉ số giá tiêu dùng CPI',
    excerpt:
      'Mối liên hệ chuỗi domino: Chỉ số lạm phát CPI Mỹ → Quyết định lãi suất của FED → Lợi suất trái phiếu kho bạc → Biến động của DXY, Vàng và Chứng khoán.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Khóa học Forex cho người mới',
    date: '15 tháng 5, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 4,
    starterOrder: 4,
    visualType: 'macro',
    sections: [
      {
        id: '1-cpi-tac-dong-vang-usd',
        number: '01',
        heading: '1. Chuỗi truyền dẫn từ CPI Mỹ tới tỷ giá USD và Vàng',
        paragraphs: [
          'Khi CPI lõi (Core CPI — đã loại trừ giá thực phẩm và năng lượng biến động ngắn hạn) tăng nóng hơn dự báo, thị trường định giá FED sẽ giữ lãi suất cao lâu hơn. Lợi suất trái phiếu Mỹ tăng kéo dòng vốn chảy vào USD (DXY tăng) và thường gây áp lực điều chỉnh ngắn hạn lên Vàng (XAU/USD) cùng nhóm cổ phiếu tăng trưởng.',
        ],
      },
    ],
  },
  // Kiến thức chứng khoán
  {
    slug: 'co-phieu-la-gi',
    title: 'Cổ phiếu là gì? Kiến thức cần biết khi đầu tư cổ phiếu',
    excerpt:
      'Bản chất việc sở hữu một phần doanh nghiệp, 2 nguồn lợi nhuận từ chênh lệch thị giá và cổ tức, cùng nguyên tắc chọn cổ phiếu nền tảng cơ bản tốt.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '10 tháng 6, 2026',
    readMinutes: 17,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 4,
    starterOrder: 1,
    visualType: 'stock',
    sections: [
      {
        id: '1-ban-chat-co-phieu',
        number: '01',
        heading: '1. Mua cổ phiếu là mua quyền đồng sở hữu doanh nghiệp',
        paragraphs: [
          'Cổ phiếu là chứng chỉ xác nhận phần vốn góp của bạn vào một công ty cổ phần. Về dài hạn (3–10 năm), giá cổ phiếu trên sàn HOSE, HNX luôn hội tụ theo tốc độ tăng trưởng lợi nhuận trên mỗi cổ phần (EPS) và hiệu quả sinh lời trên vốn chủ sở hữu (ROE) của doanh nghiệp đó.',
        ],
      },
    ],
  },
  {
    slug: 'mo-tai-khoan-chung-khoan',
    title: 'Hướng dẫn cách mở tài khoản chứng khoán Online đơn giản nhất',
    excerpt:
      'Cách mở tài khoản chứng khoán eKYC tại các công ty chứng khoán được UBCKNN cấp phép, biểu phí giao dịch, thuế bán 0.1% và lưu ý về vay Margin.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '9 tháng 6, 2026',
    readMinutes: 18,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 4,
    starterOrder: 2,
    visualType: 'stock',
    sections: [
      {
        id: '1-chon-ctck',
        number: '01',
        heading: '1. 4 tiêu chí chọn công ty chứng khoán tại Việt Nam',
        paragraphs: [
          'Chỉ mở tài khoản tại các Công ty Chứng khoán thành viên thuộc Sở Giao dịch Chứng khoán Việt Nam (SSI, Vietcap, VPS, TCBS, VNDIRECT, HSC, MBS...). So sánh 4 yếu tố: phí giao dịch cơ sở (thường 0.1%–0.15%), lãi suất margin năm, độ mượt của ứng dụng giờ ATO/ATC và chất lượng báo cáo phân tích ngành.',
        ],
      },
    ],
  },
  {
    slug: 'cach-doc-bang-gia-chung-khoan',
    title: 'Hướng dẫn cách đọc bảng giá chứng khoán cho người mới',
    excerpt:
      'Ý nghĩa 6 màu sắc trên bảng điện tử Việt Nam (Tím trần, Đỏ giảm, Vàng tham chiếu, Xanh lá tăng, Xanh lơ sàn), biên độ HOSE ±7%, HNX ±10%, UPCoM ±15% và chu kỳ thanh toán T+2.5.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '8 tháng 6, 2026',
    readMinutes: 13,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 3,
    starterOrder: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-mau-sac-bang-gia',
        number: '01',
        heading: '1. Giải mã màu sắc và cột Khớp lệnh / Dư mua – Dư bán',
        paragraphs: [
          'Trên bảng điện chứng khoán Việt Nam: Màu Vàng là Giá tham chiếu; Màu Tím là Giá trần (tăng kịch biên độ: +7% ở HOSE, +10% ở HNX, +15% ở UPCoM); Màu Xanh lơ là Giá sàn; Màu Xanh lá là tăng giá và Màu Đỏ là giảm giá so với tham chiếu. Cổ phiếu mua khớp hôm nay (ngày T0) sẽ về tài khoản sẵn sàng giao dịch vào chiều ngày làm việc T+2.',
        ],
      },
    ],
  },
  {
    slug: 'cach-doc-bao-cao-tai-chinh',
    title: 'Cách đọc báo cáo tài chính doanh nghiệp hiệu quả nhất',
    excerpt:
      'Quy trình 15 phút kiểm tra sức khỏe doanh nghiệp qua 3 bảng: Bảng cân đối kế toán, Báo cáo kết quả kinh doanh và Báo cáo lưu chuyển tiền tệ.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '6 tháng 6, 2026',
    readMinutes: 14,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 4,
    starterOrder: 4,
    visualType: 'stock',
    sections: [
      {
        id: '1-dong-tien-quan-trong-hon-loi-nhuan-giay',
        number: '01',
        heading: '1. Đối chiếu Lợi nhuận sau thuế với Lưu chuyển tiền thuần từ HĐKD (CFO)',
        paragraphs: [
          'Một doanh nghiệp báo lãi hàng trăm tỷ đồng trên Báo cáo kết quả kinh doanh nhưng Dòng tiền từ hoạt động kinh doanh (CFO) âm liên tiếp nhiều năm, đồng thời Khoản phải thu khách hàng phình to bất thường là lá cờ đỏ cảnh báo lợi nhuận ảo trên sổ sách.',
        ],
      },
    ],
  },
  {
    slug: 'he-so-beta-trong-chung-khoan',
    title: 'Hệ số Beta trong Chứng khoán là gì? Bật mí Ý NGHĨA quan trọng!',
    excerpt:
      'Hệ số Beta đo lường mức độ biến động của một cổ phiếu so với VN-Index: khi nào nên giữ cổ phiếu Beta > 1.2 và khi nào nên trú ẩn vào nhóm phòng thủ Beta < 0.8.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '2 tháng 6, 2026',
    readMinutes: 11,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-y-nghia-he-so-beta',
        number: '01',
        heading: '1. Cách đọc nhanh Hệ số Beta của cổ phiếu',
        paragraphs: [
          'VN-Index được lấy làm chuẩn với Beta = 1.0. Cổ phiếu nhóm Chứng khoán, Bất động sản thường có Beta từ 1.3 – 1.8 (tăng mạnh hơn thị trường trong sóng Uptrend nhưng cũng giảm gắt hơn trong nhịp điều chỉnh). Ngược lại, nhóm Điện, Nước, Dược phẩm thường có Beta 0.4 – 0.7 giúp bảo vệ danh mục khi vĩ mô biến động.',
        ],
      },
    ],
  },
  {
    slug: 'roce-la-gi',
    title: 'ROCE là gì? Công thức & Vai trò QUAN TRỌNG với Nhà đầu tư',
    excerpt:
      'Vì sao khi phân tích các doanh nghiệp thâm dụng vốn lớn (Thép, Điện, Khu công nghiệp), ROCE phản ánh hiệu quả sử dụng vốn toàn diện hơn cả ROE.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '2 tháng 6, 2026',
    readMinutes: 13,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-roce-vs-roe',
        number: '01',
        heading: '1. Công thức ROCE = EBIT ÷ Vốn sử dụng (Capital Employed)',
        paragraphs: [
          'ROE chỉ tính lợi nhuận trên vốn chủ sở hữu, nên một công ty vay nợ khổng lồ có thể đẩy ROE lên cao giả tạo. ROCE tính trên tổng vốn dài hạn (Vốn chủ sở hữu + Nợ vay dài hạn), giúp nhà đầu tư đánh giá chính xác 1 đồng vốn đầu tư vào nhà máy tạo ra bao nhiêu đồng lợi nhuận hoạt động trước thuế và lãi vay.',
        ],
      },
    ],
  },
  {
    slug: 'roi-la-gi',
    title: 'ROI là gì? Cách tính & BÍ MẬT đằng sau chỉ số ROI trong Đầu tư',
    excerpt:
      'Cách tính tỷ suất hoàn vốn ROI, sự thiếu sót về yếu tố thời gian của ROI cơ bản và cách quy đổi sang CAGR (Tỷ suất sinh lời kép hàng năm).',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Kiến thức chứng khoán',
    date: '2 tháng 6, 2026',
    readMinutes: 14,
    author: 'TAKEPROFIT',
    authorRole: 'Mảng Chứng khoán',
    sourcesCount: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-roi-va-cagr',
        number: '01',
        heading: '1. Lãi 50% trong 1 năm khác hoàn toàn lãi 50% sau 5 năm',
        paragraphs: [
          'ROI = (Lợi nhuận ròng ÷ Tổng chi phí đầu tư) × 100%. Để so sánh công bằng giữa cổ phiếu, gửi tiết kiệm và bất động sản có thời gian nắm giữ khác nhau, hãy luôn quy đổi ROI sang tốc độ tăng trưởng kép hàng năm (CAGR).',
        ],
      },
    ],
  },
  // Ngôi đền huyền thoại & Mở tài khoản & Ưu đãi
  {
    slug: 'paul-tudor-jones-huyen-thoai-quan-tri-rui-ro',
    title: 'Paul Tudor Jones: Quy tắc phòng thủ 5:1 của huyền thoại bắt đỉnh Black Monday 1987',
    excerpt:
      'Triết lý "Phòng thủ quan trọng gấp 10 lần tấn công" của nhà sáng lập quỹ Tudor Investment với gần 4 thập kỷ chưa từng có năm thua lỗ.',
    categorySlug: 'ngoi-den-huyen-thoai',
    categoryName: 'Ngôi đền huyền thoại',
    date: '14 tháng 9, 2026',
    readMinutes: 12,
    author: 'Nguyễn Minh Đạt',
    authorRole: 'CEO & Founder TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'legend',
    sections: [
      {
        id: '1-quy-tac-5-1',
        number: '01',
        heading: '1. Tỷ lệ bất đối xứng 5:1: Sai 4 lần vẫn có lãi lớn ở lần thứ 5',
        paragraphs: [
          'Paul Tudor Jones nổi tiếng với câu nói treo ngay trước bàn giao dịch: "Losers average losers" (Kẻ thua cuộc mới bình quân giá xuống). Ông chỉ chấp nhận mạo hiểm 1 USD khi nhìn thấy tiềm năng lợi nhuận tối thiểu 5 USD, nhờ đó ông có thể sai tới 80% số lần thử nghiệm mà tổng tài khoản vẫn tăng trưởng vượt trội.',
        ],
      },
    ],
  },
  {
    slug: 'huong-dan-xac-minh-kyc-va-bao-mat-tai-khoan',
    title: 'Hướng dẫn chuẩn bị giấy tờ KYC & 4 lớp bảo mật tài khoản giao dịch',
    excerpt:
      'Cách xác minh danh tính (POI) và địa chỉ (POA) duyệt ngay lần đầu, nguyên tắc chính chủ khi nạp rút ngân hàng và bảo mật 2FA.',
    categorySlug: 'huong-dan-mo-tai-khoan-forex',
    categoryName: 'Hướng dẫn mở tài khoản',
    date: '22 tháng 9, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    visualType: 'regulator',
    sections: [
      {
        id: '1-nguyen-tac-chinh-chu',
        number: '01',
        heading: '1. Nguyên tắc bất di bất dịch: Họ tên tài khoản ngân hàng phải trùng 100% với CCCD',
        paragraphs: [
          'Theo quy định chống rửa tiền quốc tế (AML), mọi sàn uy tín đều từ chối nạp hoặc rút tiền qua tài khoản ngân hàng của bên thứ ba (kể cả vợ/chồng hoặc người thân). Hãy dùng CCCD/Hộ chiếu còn hạn để xác minh danh tính, sao kê ngân hàng có địa chỉ để xác minh nơi cư trú và bật xác thực Google Authenticator thay vì SMS.',
        ],
      },
    ],
  },
  {
    slug: 'luu-y-khi-nhan-bonus-san-forex',
    title: 'Tổng hợp các loại Bonus sàn Forex 2026: Phân biệt Bonus chịu giá và Bonus chỉ làm Margin',
    excerpt:
      'Đừng để cháy tài khoản oan vì không phân biệt được Credit Bonus có chịu được Drawdown (Floating Loss) hay sẽ bị thu hồi ngay khi Equity chạm mức tiền gốc.',
    categorySlug: 'tong-hop-khuyen-mai-forex',
    categoryName: 'Khuyến mãi Forex',
    date: '1 tháng 12, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Ban biên tập chuyên môn',
    sourcesCount: 3,
    visualType: 'plan',
    sections: [
      {
        id: '1-hai-loai-bonus',
        number: '01',
        heading: '1. Bonus chịu giá (Drawdown-able) vs Bonus không chịu giá',
        paragraphs: [
          'Trước khi nhận bất kỳ gói thưởng nạp 50% hay 100% nào, hãy đọc kỹ điều khoản: Nếu là Bonus chịu giá (như chương trình thưởng nạp của XM), khi tiền gốc (Balance) về 0, phần Credit vẫn tiếp tục gồng lệnh cho bạn. Ngược lại, với Bonus chỉ cộng thêm Margin ảo, ngay giây phút khoản lỗ tạm thời chạm bằng đúng số tiền bạn nạp vào, toàn bộ Bonus sẽ bị rút sạch và lệnh lập tức bị Stop Out.',
        ],
      },
    ],
  },
];

export function findArticleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
