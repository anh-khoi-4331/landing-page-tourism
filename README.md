# TAKBEARTRAVEL — Website Du Lịch Sinh Thái

Website tĩnh giới thiệu điểm đến, dịch vụ đặt tour, cẩm nang du lịch, thư viện ảnh và kênh liên hệ của **TAKBEARTRAVEL**.

## Truy cập trực tuyến (GitHub Pages)

- **Link website:** https://anh-khoi-4331.github.io/landing-page-tourism/

Khi truy cập tên miền trên, file `index.html` ở thư mục gốc sẽ tự động chuyển hướng vào trang chủ `templates/index.html`.

---

## Cấu trúc thư mục

```text
.
├── index.html                  # Tự động chuyển hướng vào templates/index.html
├── .nojekyll                   # Tắt xử lý Jekyll trên GitHub Pages
├── assets/
│   └── css/
│       ├── layout.css          # CSS dùng chung (biến màu, icon, trạng thái nav)
│       ├── index.css           # CSS trang Trang chủ
│       ├── gioi-thieu.css      # CSS trang Giới thiệu & Điểm đến
│       ├── dich-vu.css         # CSS trang Dịch vụ & Đặt tour
│       ├── cam-nang.css        # CSS trang Cẩm nang du lịch
│       ├── thu-vien.css        # CSS trang Thư viện ảnh
│       └── lien-he.css         # CSS trang Liên hệ & Góp ý
├── src/
│   ├── tailwind-config.js      # Cấu hình Tailwind CSS (màu sắc, font, spacing)
│   ├── layout.js               # Nạp header/footer dùng chung và active menu
│   ├── dich-vu.js              # Chuyển tab lịch trình & xử lý form đặt tour
│   ├── thu-vien.js             # Bộ lọc ảnh & lightbox phóng to ảnh
│   └── lien-he.js              # Xử lý form góp ý
└── templates/
    ├── layouts/
    │   ├── header.html         # Header & menu điều hướng dùng chung
    │   └── footer.html         # Footer dùng chung
    ├── index.html              # Trang chủ
    ├── gioi-thieu.html         # Giới thiệu & Điểm đến
    ├── dich-vu.html            # Dịch vụ & Đặt tour
    ├── cam-nang.html           # Cẩm nang du lịch
    ├── thu-vien.html           # Thư viện ảnh
    └── lien-he.html            # Liên hệ & Góp ý
```

---

## Hướng dẫn chạy dự án ở máy local (VS Code Live Server)

1. Mở thư mục dự án bằng **VS Code**.
2. Cài đặt extension **Live Server** (Ritwick Dey) trong tab Extensions (`Ctrl+Shift+X`).
3. Nhấp chuột phải vào file `index.html` (hoặc `templates/index.html`) → chọn **Open with Live Server** (hoặc bấm nút **Go Live** ở góc dưới bên phải VS Code).
4. Trình duyệt sẽ tự động mở và chuyển hướng vào trang chủ.

---

## Cập nhật & xuất bản lên GitHub Pages

```powershell
git add .
git commit -m "update: nội dung cập nhật"
git push -u origin main
```

Sau khi push, vào **Settings → Pages** trên GitHub, chọn **Source:** `Deploy from a branch`, **Branch:** `main` / `/ (root)` và bấm **Save** để xuất bản tại `https://anh-khoi-4331.github.io/landing-page-tourism/`.

---

## Bật tính năng ghi đơn hàng trực tiếp vào Google Sheet (`Đơn hàng Website`)

- Sheet nội dung (lịch trình, bảng giá, địa danh, điểm đến, lưu ý) được cấu hình **chỉ đọc (read-only)**.
- Sheet đơn hàng chỉ đọc/ghi duy nhất tab **`Đơn hàng Website`** (`gid=0`), **không** đọc hoặc ghi tab Admin **`Tổng quan`**.
- Sheet đơn hàng chứa thông tin khách: để quyền **Hạn chế**. Web chỉ ghi và tra cứu (cần đúng cả SĐT và mã khách hàng) qua Apps Script.
- Để form Đặt Tour & Thanh Toán và ô Tra cứu trên `templates/dich-vu.html` hoạt động:
  1. Mở Google Sheet đơn hàng → **Tiện ích mở rộng (Extensions) → Apps Script**.
  2. Dán nội dung file [src/google-apps-script-orders.gs](src/google-apps-script-orders.gs) vào `Code.gs`.
  3. Chọn **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`).
  4. Dán URL Web App nhận được vào `ORDER_WEBAPP_URL` trong [src/sheets-api.js](src/sheets-api.js), sau đó commit và push lại.

