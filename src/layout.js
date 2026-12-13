const FALLBACK_HEADER_HTML = `<header class="bg-primary text-on-primary sticky top-0 z-50 border-b border-primary-container">
  <div class="max-w-7xl mx-auto px-4 sm:px-page-margin h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-gutter-lg">
    <a href="index.html" class="inline-flex items-center gap-2 sm:gap-gutter-sm min-w-0">
      <img src="../assets/images/logo-takbeartravel.jpg" alt="Logo TAKBEARTRAVEL" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-2 ring-sun-gold shrink-0">
      <span class="font-headline text-title-md sm:text-title-lg text-on-primary tracking-tight truncate">TAKBEARTRAVEL</span>
    </a>

    <nav aria-label="Điều hướng chính" class="hidden lg:flex items-center gap-gutter-xl">
      <a href="index.html" data-nav="index" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change whitespace-nowrap">Trang chủ</a>
      <a href="gioi-thieu.html" data-nav="gioi-thieu" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change whitespace-nowrap">Giới thiệu</a>
      <a href="dich-vu.html" data-nav="dich-vu" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change whitespace-nowrap">Dịch vụ</a>
      <a href="cam-nang.html" data-nav="cam-nang" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change whitespace-nowrap">Cẩm nang</a>
      <a href="thu-vien.html" data-nav="thu-vien" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change whitespace-nowrap">Thư viện</a>
      <a href="lien-he.html" data-nav="lien-he" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change whitespace-nowrap">Liên hệ</a>
    </nav>

    <div class="flex items-center gap-2 sm:gap-gutter-sm shrink-0">
      <a href="dich-vu.html#dat-tour" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" class="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-accent text-on-accent font-label hover:bg-sun-gold transition-colors duration-state-change ease-state-change whitespace-nowrap">
        <span data-design-text-token="label-lg">Đặt Tour Ngay</span>
      </a>
      <button type="button" id="mobile-nav-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Mở menu điều hướng" class="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-container text-on-primary shrink-0">
        <span class="material-symbols-outlined" aria-hidden="true">menu</span>
      </button>
    </div>
  </div>

  <div id="mobile-nav" class="hidden lg:hidden bg-primary-container border-t border-secondary px-4 sm:px-page-margin py-gutter-md">
    <div class="flex flex-col gap-gutter-sm">
      <a href="index.html" data-nav="index" class="mobile-nav-link font-label text-label-lg text-on-primary py-1.5">Trang chủ</a>
      <a href="gioi-thieu.html" data-nav="gioi-thieu" class="mobile-nav-link font-label text-label-lg text-on-primary py-1.5">Giới thiệu</a>
      <a href="dich-vu.html" data-nav="dich-vu" class="mobile-nav-link font-label text-label-lg text-on-primary py-1.5">Dịch vụ</a>
      <a href="cam-nang.html" data-nav="cam-nang" class="mobile-nav-link font-label text-label-lg text-on-primary py-1.5">Cẩm nang</a>
      <a href="thu-vien.html" data-nav="thu-vien" class="mobile-nav-link font-label text-label-lg text-on-primary py-1.5">Thư viện</a>
      <a href="lien-he.html" data-nav="lien-he" class="mobile-nav-link font-label text-label-lg text-on-primary py-1.5">Liên hệ</a>
      <a href="dich-vu.html#dat-tour" class="sm:hidden mt-2 inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-accent text-on-accent font-label text-label-lg">Đặt Tour Ngay</a>
    </div>
  </div>
</header>`;

const FALLBACK_FOOTER_HTML = `<footer class="bg-primary text-on-primary border-t-4 border-sun-gold">
  <div class="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
    <div class="flex flex-col gap-gutter-md">
      <div class="inline-flex items-center gap-gutter-sm">
        <img src="../assets/images/logo-takbeartravel.jpg" alt="Logo TAKBEARTRAVEL" class="w-10 h-10 rounded-full object-cover ring-2 ring-sun-gold shrink-0">
        <span class="font-headline text-title-lg text-on-primary">TAKBEARTRAVEL</span>
      </div>
      <p class="text-body-sm text-on-primary-container text-pretty max-w-sm">
        Đơn vị tổ chức tour du lịch sinh thái bản địa tại Vườn Quốc gia Tà Đùng, cam kết du lịch xanh không rác thải nhựa và đồng hành cùng cộng đồng M&#39;Nông.
      </p>
      <p class="text-body-sm text-sun-gold/90 text-pretty max-w-sm">
        Website là sản phẩm bổ trợ cho bài Báo cáo cuối kì học phần Quản trị kinh doanh lữ hành du lịch - Trường Đại học Sư phạm TP.HCM. Thông tin và giao diện mang tính chất tham khảo. Sinh viên thực hiện: Đoàn Lê Anh Khôi, MSSV 50.01.619.034.
      </p>
    </div>

    <div class="flex flex-col gap-gutter-sm">
      <h3 class="font-headline text-title-lg text-sun-gold">Khám Phá Trang</h3>
      <div class="grid grid-cols-2 gap-gutter-sm text-body-sm">
        <a href="index.html" class="text-on-primary hover:text-sun-gold transition-colors">Trang chủ</a>
        <a href="gioi-thieu.html" class="text-on-primary hover:text-sun-gold transition-colors">Giới thiệu</a>
        <a href="dich-vu.html" class="text-on-primary hover:text-sun-gold transition-colors">Dịch vụ &amp; Đặt tour</a>
        <a href="dich-vu.html#chinh-sach" class="text-on-primary hover:text-sun-gold transition-colors">Chính sách &amp; Quy định</a>
        <a href="cam-nang.html" class="text-on-primary hover:text-sun-gold transition-colors">Cẩm nang du lịch</a>
        <a href="thu-vien.html" class="text-on-primary hover:text-sun-gold transition-colors">Thư viện ảnh</a>
        <a href="lien-he.html" class="text-on-primary hover:text-sun-gold transition-colors">Liên hệ &amp; Góp ý</a>
        <a href="admin.html" class="text-sun-gold/80 hover:text-sun-gold transition-colors">Quản trị (Admin)</a>
      </div>
    </div>

    <div class="flex flex-col gap-gutter-sm">
      <h3 class="font-headline text-title-lg text-sun-gold">Liên Hệ Nhanh</h3>
      <div class="flex flex-col gap-gutter-xs text-body-sm text-on-primary-container">
        <p class="inline-flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-sun-gold text-title-md" aria-hidden="true">call</span><span class="tabular-nums">Hotline 24/7: 0123 456 789</span></p>
        <p class="inline-flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-sun-gold text-title-md" aria-hidden="true">mail</span><span>contact@takbeartravel.vn</span></p>
        <p class="inline-flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-sun-gold text-title-md" aria-hidden="true">location_on</span><span>Thôn 3, Xã Tà Đùng, Tỉnh Lâm Đồng</span></p>
      </div>
    </div>
  </div>
  <div class="border-t border-primary-container py-gutter-md px-page-margin">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-body-sm text-on-primary-container">
      <span>© 2026 TAKBEARTRAVEL. Bảo lưu mọi quyền.</span>
      <span>Du lịch sinh thái bền vững đại ngàn Tây Nguyên</span>
    </div>
  </div>
</footer>`;

async function loadPartial(targetId, url, fallbackHtml) {
  const container = document.getElementById(targetId);
  if (!container) return null;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load ${url}: ${response.status}`);
    }
    container.innerHTML = await response.text();
  } catch (error) {
    if (fallbackHtml) {
      container.innerHTML = fallbackHtml;
    } else {
      throw error;
    }
  }
  return container;
}

function getCurrentPageKey() {
  const bodyPage = document.body?.dataset?.page;
  if (bodyPage) return bodyPage === 'trang-chu' ? 'index' : bodyPage;

  const fileName = window.location.pathname.split('/').pop() || 'index.html';
  return fileName.replace(/\.html$/i, '');
}

function highlightActiveNav(headerRoot) {
  if (!headerRoot) return;
  const pageKey = getCurrentPageKey();

  headerRoot.querySelectorAll('.nav-link').forEach((link) => {
    const isActive = link.dataset.nav === pageKey;
    link.classList.toggle('is-active', isActive);
    link.classList.toggle('text-sun-gold', isActive);
    link.classList.toggle('border-b-2', isActive);
    link.classList.toggle('border-sun-gold', isActive);
    link.classList.toggle('text-on-primary', !isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  headerRoot.querySelectorAll('.mobile-nav-link').forEach((link) => {
    const isActive = link.dataset.nav === pageKey;
    link.classList.toggle('is-active', isActive);
    link.classList.toggle('text-sun-gold', isActive);
    link.classList.toggle('text-on-primary', !isActive);
  });
}

function initMobileNav(headerRoot) {
  if (!headerRoot) return;
  const toggleBtn = headerRoot.querySelector('#mobile-nav-toggle');
  const mobileNav = headerRoot.querySelector('#mobile-nav');
  if (!toggleBtn || !mobileNav) return;

  toggleBtn.addEventListener('click', () => {
    const isHidden = mobileNav.classList.toggle('hidden');
    toggleBtn.setAttribute('aria-expanded', String(!isHidden));
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const [headerRoot] = await Promise.all([
      loadPartial('site-header', 'layouts/header.html', FALLBACK_HEADER_HTML),
      loadPartial('site-footer', 'layouts/footer.html', FALLBACK_FOOTER_HTML),
    ]);
    highlightActiveNav(headerRoot);
    initMobileNav(headerRoot);
  } catch (error) {
    console.error('Layout initialization error:', error);
  }
});
