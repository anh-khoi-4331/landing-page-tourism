# Hướng dẫn sử dụng website TAKBEARTRAVEL

Địa chỉ website: https://anh-khoi-4331.github.io/landing-page-tourism/

- [Phần A — Dành cho khách tham quan](#phần-a--dành-cho-khách-tham-quan)
- [Phần B — Dành cho người quản lý website](#phần-b--dành-cho-người-quản-lý-website)
- [Công nghệ và công cụ sử dụng](#công-nghệ-và-công-cụ-sử-dụng)

---

## Phần A — Dành cho khách tham quan

### 1. Di chuyển giữa các trang

Dùng menu ở đầu trang. Trên điện thoại, bấm nút **☰** để mở menu. Nút **Đặt Tour Ngay** đưa bạn thẳng đến form đặt tour.

| Trang | Nội dung |
| --- | --- |
| **Trang chủ** | Trải nghiệm nổi bật, giá tour, điểm đến tiêu biểu |
| **Giới thiệu** | Truyền thuyết, địa danh và các điểm tham quan. Bấm nút lọc để xem theo cụm điểm đến |
| **Dịch vụ** | Lịch trình, bảng giá, đặt tour, tra cứu đơn |
| **Cẩm nang** | Lưu ý khi đi Tà Đùng, lọc theo nhóm |
| **Thư viện** | Ảnh thực tế. Chọn chủ đề để lọc, bấm ảnh để phóng to. Đóng bằng nút **×**, phím **Esc** hoặc bấm ra ngoài ảnh |
| **Liên hệ** | Hotline, email, địa chỉ, lộ trình, đánh giá của khách, form góp ý |

### 2. Xem lịch trình

Vào **Dịch vụ**, chọn tab **Tour 2N1Đ** hoặc **Tour 3N2Đ**.

### 3. Đặt tour

1. Vào **Dịch vụ** (hoặc bấm **Đặt Tour Ngay**).
2. Điền các ô có dấu `*`:

   | Ô | Yêu cầu |
   | --- | --- |
   | Tên khách hàng | 2–60 ký tự, không chứa số |
   | Số điện thoại | Số Việt Nam, ví dụ `0908 123 456` hoặc `+84908123456` |
   | Email | Dạng `ten@gmail.com` |
   | Địa chỉ / Điểm đón | Ít nhất 5 ký tự |
   | Gói tour | Chọn trong danh sách |
   | Ngày khởi hành | Từ ngày mai đến tối đa 1 năm tới |
   | Số lượng khách | 1–30 |
   | Thanh toán | Chuyển khoản, Ví MoMo hoặc Tiền mặt khi đón đoàn |

3. Kiểm tra **Tổng thành tiền tạm tính**.
4. Nếu chuyển khoản, ghi nội dung `TAKBEAR + số điện thoại`. Liên hệ TAKBEARTRAVEL để nhận số tài khoản. Chỉ đánh dấu **Tôi đã hoàn tất chuyển khoản** khi bạn đã chuyển tiền.
5. Bấm **Xác Nhận Đặt Tour & Lưu Đơn**.
6. **Ghi lại mã khách hàng** (dạng `TB-123456`) trong thông báo thành công. Bạn cần mã này để tra cứu đơn.

Nếu hiện thông báo "Chưa gửi được đơn đặt tour", hãy thử lại hoặc gọi hotline.

### 4. Tra cứu đơn đã đặt

Ở mục **Tra Cứu Đơn Hàng Đã Đặt** (trang Dịch vụ), nhập **số điện thoại** và **mã khách hàng**, rồi bấm **Tra cứu**. Kết quả gồm gói tour, số khách, tổng tiền, tình trạng thanh toán và trạng thái đơn.

### 5. Gửi góp ý

Form góp ý ở trang **Liên hệ** hiện **chưa lưu nội dung gửi đi**. Nếu cần phản hồi, vui lòng gọi hotline hoặc gửi email tới `contact@takbeartravel.vn`.

---

## Phần B — Dành cho người quản lý website

### 1. Sửa nội dung bằng Google Sheet (không cần sửa code)

Sheet nội dung: https://docs.google.com/spreadsheets/d/1PErbDs06Ix8IfUicKBRkcIVUFVK7AAjKcULbKUR8xyg/edit

Website đọc các tab: lịch trình 2N1Đ, lịch trình 3N2Đ, bảng giá, địa danh, điểm đến, lưu ý và **THƯ MỤC ẢNH**. Sửa xong, **tải lại trang web** để thấy thay đổi.

- Giữ nguyên **thứ tự cột** và các dòng tiêu đề (ví dụ `Quy mô đoàn`, `Chi phí khác`).
- Tab điểm đến và lưu ý: chỉ những dòng có **STT là số** mới hiển thị.
- Sheet phải cho phép người ngoài **xem** (không cho sửa), nếu không web sẽ báo "Không thể tải dữ liệu".
- Những gì ghi trong tab lịch trình và bảng giá (kể cả chi phí, biên lợi nhuận) có thể hiện công khai trên web.

### 2. Thay ảnh

1. Tải ảnh lên Google Drive, chia sẻ **Bất kỳ ai có đường liên kết → Người xem**.
2. Mở tab **THƯ MỤC ẢNH**, tìm tên file ở cột B và dán link vào cột E.

Tên file ứng với từng vị trí: xem [DANH_SACH_ANH.md](assets/images/DANH_SACH_ANH.md).

### 3. Xử lý đơn hàng

Đơn mới nằm ở tab **`Đơn hàng Website`** của [sheet đơn hàng](https://docs.google.com/spreadsheets/d/1WqpYImFa3Ay_nZL_q6m4UnwwdKYmKH_rjgZ2xuhMoew/edit).

- Đơn mới có trạng thái **Chờ xác nhận**.
- Cập nhật cột **M** (tình trạng thanh toán) và cột **N** (trạng thái đơn). Khách thấy thay đổi khi tra cứu.
- "Đã thanh toán" là do **khách tự đánh dấu**. Luôn đối chiếu sao kê trước khi xác nhận.
- Ngày khởi hành nằm trong cột **O** (ghi chú).
- Giữ sheet này ở quyền **Hạn chế** vì có thông tin cá nhân của khách.

Cách cài đặt Apps Script để nhận đơn: xem [README.md](README.md).

### 4. Nội dung phải sửa trong code

| Nội dung | File |
| --- | --- |
| Hotline, email, địa chỉ cuối trang | `templates/layouts/footer.html` và `FALLBACK_FOOTER_HTML` trong `src/layout.js` |
| Menu đầu trang | `templates/layouts/header.html` và `FALLBACK_HEADER_HTML` trong `src/layout.js` |
| Thông tin trang Liên hệ, đánh giá khách | `templates/lien-he.html` |
| Giá tour 2N1Đ (2.450.000 đ) | `src/dich-vu.js` và `templates/dich-vu.html` |

Sửa xong, đẩy code lên GitHub theo hướng dẫn trong [README.md](README.md).

---

## Công nghệ và công cụ sử dụng

### Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Giao diện | HTML5, CSS3, JavaScript thuần (không dùng framework, không cần build) |
| Định dạng giao diện | Tailwind CSS (nạp qua CDN, kèm plugin `forms` và `container-queries`) |
| Phông chữ và biểu tượng | Google Fonts (Be Vietnam Pro, Plus Jakarta Sans, Spline Sans Mono), Material Symbols |
| Dữ liệu nội dung | Google Sheets |
| Lưu ảnh | Google Drive |
| Nhận và tra cứu đơn hàng | Google Apps Script (Web App) |
| Lưu trữ website | GitHub Pages |

### Công cụ

| Công cụ | Mục đích |
| --- | --- |
| **Antigravity** | Vibe code: viết và chỉnh sửa mã bằng cách mô tả yêu cầu cho AI |
| VS Code + Live Server | Sửa mã và chạy thử trên máy |
| Git + GitHub | Quản lý phiên bản và xuất bản website |

### Hướng dẫn vibe code cho người không rành kỹ thuật

**Vibe code** là bạn mô tả bằng lời điều mình muốn, AI sẽ viết mã giúp bạn.

Trước tiên, hãy kiểm tra: chữ, giá, lịch trình và ảnh phần lớn [sửa được ngay trên Google Sheet](#1-sửa-nội-dung-bằng-google-sheet-không-cần-sửa-code), không cần vibe code.

- **Mở đúng thư mục:** mở Antigravity, chọn thư mục chứa website, rồi gõ yêu cầu vào khung chat với AI.
- **Mỗi lần chỉ yêu cầu một việc:** làm xong và kiểm tra rồi mới sang việc khác.
- **Nói rõ trang nào, chỗ nào, đổi thành gì.** Ví dụ:
  - Chưa rõ: "sửa số điện thoại"
  - Rõ: "Ở cuối mọi trang, đổi hotline thành 0908 682 412"
- **Gửi kèm ảnh chụp màn hình** khi khó tả bằng lời.
- **Yêu cầu giải thích trước khi làm:** "Hãy cho tôi biết bạn sẽ sửa gì, chưa sửa vội."
- **Giữ phạm vi:** thêm câu "Chỉ sửa phần này, không đổi chỗ khác."
- **Xem thử trước khi đưa lên mạng:** nhờ AI chạy website trên máy, kiểm tra cả giao diện máy tính và điện thoại.
- **Sai thì nói cụ thể:** mô tả bạn thấy gì và bạn mong thấy gì, hoặc dán nguyên thông báo lỗi. Nếu càng sửa càng rối, yêu cầu "Hoàn tác thay đổi vừa rồi".
- **Đưa lên mạng:** khi đã ưng ý, nhắn "Commit và push lên GitHub", đợi vài phút rồi tải lại website.
- **Không gửi cho AI** mật khẩu, thông tin ngân hàng hay dữ liệu khách hàng.
- **Hỏi người rành kỹ thuật** trước khi sửa phần đặt tour, thanh toán hoặc đơn hàng.
