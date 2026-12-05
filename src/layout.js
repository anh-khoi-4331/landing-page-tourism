const FALLBACK_HEADER_HTML = `<header class="bg-primary text-on-primary sticky top-0 z-50 border-b border-primary-container">
  <div class="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
    <a href="index.html" class="inline-flex items-center gap-gutter-sm shrink-0">
      <span class="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sun-gold">
        <span class="material-symbols-outlined text-title-lg" aria-hidden="true">landscape</span>
      </span>
      <span class="font-headline text-title-lg text-on-primary tracking-tight">Tà Đùng Wild Tour</span>
    </a>

    <nav aria-label="Điều hướng chính" class="hidden lg:flex items-center gap-gutter-xl">
      <a href="index.html" data-nav="index" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change">Trang chủ</a>
      <a href="gioi-thieu.html" data-nav="gioi-thieu" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change">Giới thiệu</a>
      <a href="dich-vu.html" data-nav="dich-vu" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change">Dịch vụ</a>
      <a href="cam-nang.html" data-nav="cam-nang" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change">Cẩm nang</a>
      <a href="thu-vien.html" data-nav="thu-vien" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change">Thư viện</a>
      <a href="lien-he.html" data-nav="lien-he" class="nav-link font-label text-label-lg text-on-primary hover:text-sun-gold pb-1 transition-colors duration-state-change">Liên hệ</a>
    </nav>

    <div class="flex items-center gap-gutter-sm shrink-0">
      <a href="dich-vu.html#dat-tour" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-accent text-on-accent font-label hover:bg-sun-gold transition-colors duration-state-change ease-state-change">
        <span data-design-text-token="label-lg">Đặt Tour Ngay</span>
      </a>
      <button type="button" id="mobile-nav-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Mở menu điều hướng" class="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-container text-on-primary">
        <span class="material-symbols-outlined" aria-hidden="true">menu</span>
      </button>
    </div>
  </div>

  <div id="mobile-nav" class="hidden lg:hidden bg-primary-container border-t border-secondary px-page-margin py-gutter-md">
    <div class="flex flex-col gap-gutter-sm">
      <a href="index.html" data-nav="index" class="mobile-nav-link font-label text-label-lg text-on-primary py-1">Trang chủ</a>
      <a href="gioi-thieu.html" data-nav="gioi-thieu" class="mobile-nav-link font-label text-label-lg text-on-primary py-1">Giới thiệu</a>
      <a href="dich-vu.html" data-nav="dich-vu" class="mobile-nav-link font-label text-label-lg text-on-primary py-1">Dịch vụ</a>
      <a href="cam-nang.html" data-nav="cam-nang" class="mobile-nav-link font-label text-label-lg text-on-primary py-1">Cẩm nang</a>
      <a href="thu-vien.html" data-nav="thu-vien" class="mobile-nav-link font-label text-label-lg text-on-primary py-1">Thư viện</a>
      <a href="lien-he.html" data-nav="lien-he" class="mobile-nav-link font-label text-label-lg text-on-primary py-1">Liên hệ</a>
    </div>
  </div>
</header>`;

const FALLBACK_FOOTER_HTML = `<footer class="bg-primary text-on-primary border-t-4 border-sun-gold">
  <div class="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
    <div class="flex flex-col gap-gutter-md">
      <div class="inline-flex items-center gap-gutter-sm">
        <span class="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sun-gold">
          <span class="material-symbols-outlined text-title-lg" aria-hidden="true">landscape</span>
        </span>
        <span class="font-headline text-title-lg text-on-primary">Tà Đùng Wild Tour</span>
      </div>
      <p class="text-body-sm text-on-primary-container text-pretty max-w-sm">
        Đơn vị tổ chức tour du lịch sinh thái bản địa tại Vườn Quốc gia Tà Đùng, cam kết du lịch xanh không rác thải nhựa và đồng hành cùng cộng đồng M&#39;Nông.
      </p>
    </div>

    <div class="flex flex-col gap-gutter-sm">
      <h3 class="font-headline text-title-lg text-sun-gold">Khám Phá Trang</h3>
      <div class="grid grid-cols-2 gap-gutter-sm text-body-sm">
        <a href="index.html" class="text-on-primary hover:text-sun-gold transition-colors">Trang chủ</a>
        <a href="gioi-thieu.html" class="text-on-primary hover:text-sun-gold transition-colors">Giới thiệu</a>
        <a href="dich-vu.html" class="text-on-primary hover:text-sun-gold transition-colors">Dịch vụ &amp; Đặt tour</a>
        <a href="cam-nang.html" class="text-on-primary hover:text-sun-gold transition-colors">Cẩm nang du lịch</a>
        <a href="thu-vien.html" class="text-on-primary hover:text-sun-gold transition-colors">Thư viện ảnh</a>
        <a href="lien-he.html" class="text-on-primary hover:text-sun-gold transition-colors">Liên hệ &amp; Góp ý</a>
      </div>
    </div>

    <div class="flex flex-col gap-gutter-sm">
      <h3 class="font-headline text-title-lg text-sun-gold">Liên Hệ Nhanh</h3>
      <div class="flex flex-col gap-gutter-xs text-body-sm text-on-primary-container">
        <p class="inline-flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-sun-gold text-title-md" aria-hidden="true">call</span><span class="tabular-nums">Hotline 24/7: 0908 682 412</span></p>
        <p class="inline-flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-sun-gold text-title-md" aria-hidden="true">mail</span><span>chao@tadungwildtour.vn</span></p>
        <p class="inline-flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-sun-gold text-title-md" aria-hidden="true">location_on</span><span>Thôn 3, Xã Đắk Som, Đắk Glong, Đắk Nông</span></p>
      </div>
    </div>
  </div>
  <div class="border-t border-primary-container py-gutter-md px-page-margin">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-body-sm text-on-primary-container">
      <span>© 2026 Tà Đùng Wild Tour. Bảo lưu mọi quyền.</span>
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
