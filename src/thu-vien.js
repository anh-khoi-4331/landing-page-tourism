function filterGallery(category, btn) {
  document.querySelectorAll('.gallery-filter-btn').forEach((el) => {
    el.className = 'gallery-filter-btn px-gutter-lg py-2.5 rounded-full bg-surface-container text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-label-md cursor-pointer transition-colors';
  });

  if (btn) {
    btn.className = 'gallery-filter-btn px-gutter-lg py-2.5 rounded-full bg-accent text-on-accent font-label text-label-md cursor-pointer transition-colors';
  }

  document.querySelectorAll('.gallery-item').forEach((item) => {
    const matches = category === 'all' || item.dataset.category === category;
    item.classList.toggle('hidden', !matches);
  });
}

function openLightbox(src, caption) {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-img');
  const captionEl = document.getElementById('lightbox-caption');
  if (!modal || !img || !captionEl) return;

  img.referrerPolicy = 'no-referrer';
  img.src = src;
  img.alt = caption;
  captionEl.textContent = caption;
  modal.classList.remove('hidden');
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.classList.add('hidden');
  }
}

window.filterGallery = filterGallery;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.gallery-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterGallery(btn.dataset.filter || 'all', btn);
    });
  });

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const caption = item.dataset.caption || img?.alt || '';
      if (img?.src) {
        openLightbox(img.src, caption);
      }
    });
  });

  const closeBtn = document.getElementById('lightbox-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeLightbox);
  }

  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeLightbox();
    }
  });
});
