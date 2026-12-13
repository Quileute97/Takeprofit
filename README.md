# SINVEST Clone — Nền tảng Kiến thức Đầu tư, Forex & Xếp hạng Sàn

Website đầu tư & kiến thức giao dịch được thiết kế theo giao diện và cấu trúc tính năng của **sinvest.io** (phiên bản thiết kế Aurora Glassmorphism Dark/Light).

## Tính năng nổi bật

- **Giao diện Sáng / Tối (`data-theme="dark" | "light"`)**: Chuyển đổi mượt mà không nháy màu, tự động lưu lựa chọn vào `localStorage`, đi kèm hiệu ứng **Aurora Backdrop**, lưới kỹ thuật **64px Grid**, thẻ **Glassmorphism** và hiệu ứng ánh sáng theo trỏ chuột (**Spotlight**).
- **Trang chủ (`/`)**: Hero + Bento Grid 5 ô (bài viết tâm điểm, biểu đồ 704 bài viết, 49 sàn xếp hạng), dải băng chuyền **Marquee** 56 sàn, Học theo chủ đề, 4 cụm chuyên mục, Top 6 sàn dẫn đầu và Tủ sách hiệu ứng nghiêng 3D.
- **Bảng xếp hạng sàn (`/san`)**: Tổng hợp điểm minh bạch từ **Trustpilot** và **Forex Peace Army (FPA)**, bộ lọc sắp xếp tức thì (`Tổng hợp`, `Trustpilot`, `FPA`), ô tìm kiếm sàn theo tên/giấy phép, thẻ tài trợ ưu đãi, cùng khu vực tách riêng sàn có cảnh báo đánh giá giả & sàn ngừng hoạt động.
- **Khóa học Forex 101 (`/khoa-hoc/forex-101`)**: Giáo trình 9 chương / 39 bài học từ con số 0, **tự động lưu tiến độ bài đã học** trên trình duyệt, thanh tiến độ phân đoạn sticky và **bài trắc nghiệm tự chấm điểm** kèm lời giải.
- **Chuyên mục & Blog (`/chuyen-muc/:slug`, `/blog`)**: Kiến thức Forex, Kiến thức Chứng khoán, Đánh giá sàn, Chuyện Trading, Ngôi đền huyền thoại, Khuyến mãi... kèm carousel **"Nên đọc trước" (`01`–`04`)** và phân trang.
- **Review sách (`/chuyen-muc/review-sach`)**: Tủ sách xòe quạt 5 cuốn trên desktop, lọc theo chủ đề, điểm Goodreads, 3 bài học cốt lõi và liên kết tra sách bản quyền.
- **Chi tiết bài viết & Đánh giá sàn (`/:slug`)**: Thanh tiến độ đọc trên đỉnh trang, mục lục sticky tự động highlight theo vị trí cuộn (Scroll-spy), bảng so sánh tài khoản, hộp Chia sẻ nhanh và điều hướng bài học kế tiếp.
- **Macro & Rate Spread Terminal (`/macro-terminal`)**: Trạm phân tích vĩ mô & chênh lệch lãi suất 2020–2026 cho `GBP/USD`, `EUR/USD`, `XAU/USD` (khung `M1`, `Q1`, `D1`), bộ mô phỏng Fair Value theo Rate Differential / DXY / CPI / Real Yield và luồng giá Realtime Twelve Data (WebSocket + REST).
- **Tìm kiếm tức thì (`/tim-kiem`)**: Nhấn phím tắt `/` từ bất kỳ đâu để mở tìm kiếm, hỗ trợ **tìm tiếng Việt không dấu** trên toàn bộ sàn, bài viết, bài học và sách.

## Chạy dự án

```bash
npm install
npm run dev
```

Build bản production tĩnh (`dist/`):

```bash
npm run build
```
