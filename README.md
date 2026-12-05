# Tà Đùng Wild Tour — Website Du Lịch Sinh Thái

Website tĩnh giới thiệu điểm đến, dịch vụ đặt tour, cẩm nang du lịch, thư viện ảnh và kênh liên hệ của **Tà Đùng Wild Tour**.

## Truy cập trực tuyến (GitHub Pages)

- **Trang web (GitHub Pages):** https://anh-khoi-4331.github.io/landing-page-tourism/
- **Repository:** https://github.com/anh-khoi-4331/landing-page-tourism

Khi truy cập tên miền GitHub Pages ở trên, file `index.html` ở thư mục gốc sẽ tự động chuyển hướng vào trang chủ `templates/index.html`.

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

## Hướng dẫn chạy dự án ở máy local

Dự án sử dụng `fetch()` trong `src/layout.js` để nạp `templates/layouts/header.html` và `templates/layouts/footer.html` (kèm fallback nếu mở trực tiếp bằng `file://`), vì vậy nên chạy qua một local HTTP server để xem đầy đủ như trên GitHub Pages.

### Cách 1: Dùng Python (khuyến nghị)

Mở terminal tại thư mục gốc của dự án và chạy:

```powershell
python -m http.server 8000
```

Sau đó mở trình duyệt và truy cập:
- http://localhost:8000/ (tự động chuyển hướng vào trang chủ)
- hoặc http://localhost:8000/templates/index.html

### Cách 2: Dùng VS Code Live Server

1. Cài extension **Live Server** trong VS Code.
2. Nhấp chuột phải vào `index.html` (hoặc `templates/index.html`) → chọn **Open with Live Server**.

### Cách 3: Dùng Node.js

```powershell
npx serve .
```

---

## Hướng dẫn push code & bật GitHub Pages

### 1. Push code lên GitHub

```powershell
git add .
git commit -m "docs: add README"
git push -u origin main
```

### 2. Bật GitHub Pages (chỉ cần làm lần đầu)

1. Mở repository trên GitHub: https://github.com/anh-khoi-4331/landing-page-tourism
2. Vào **Settings** → chọn **Pages** ở menu bên trái.
3. Trong mục **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` — thư mục `/ (root)`
4. Nhấn **Save** và chờ 1–2 phút để trang được xuất bản tại:
   https://anh-khoi-4331.github.io/landing-page-tourism/
