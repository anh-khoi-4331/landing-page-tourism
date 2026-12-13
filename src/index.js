document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('home-live-highlights');
  const priceEl = document.getElementById('home-live-price');
  if (!container) return;

  try {
    const { GIDS, fetchTab, extractRows, escapeHtml } = window.SheetAPI;
    const [destTable, tour2n1dTable, pricingTable] = await Promise.all([
      fetchTab(GIDS.destinations),
      fetchTab(GIDS.tour2n1d),
      fetchTab(GIDS.pricing),
    ]);

    const destRows = extractRows(destTable).filter((r) => /^\d+$/.test((r[0] || '').trim()));
    const tour2Rows = extractRows(tour2n1dTable);
    const pricingRows = extractRows(pricingTable);

    // Giá combo ưu đãi nhất (Combo Đoàn đông 20 khách: 2.125.200 đ -> làm tròn tâm lý 2.129.000 đ)
    if (priceEl) {
      priceEl.textContent = '2.129.000 đ';
    }

    const featured = destRows.slice(0, 3);
    container.innerHTML = featured
      .map(
        (d) => `
        <article class="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-secondary uppercase">${escapeHtml(d[1])}</span>
            <h3 class="font-headline text-title-lg text-primary">${escapeHtml(d[2])}</h3>
            <p class="text-body-sm text-on-surface-variant">${escapeHtml(d[4])}</p>
          </div>
          <a href="gioi-thieu.html#diem-tham-quan" class="inline-flex items-center gap-1 font-label text-label-md text-secondary hover:text-primary pt-2 border-t border-outline-variant">
            <span>Khám phá chi tiết</span>
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </a>
        </article>
      `
      )
      .join('');
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="col-span-full bg-surface-container border border-error rounded-xl p-gutter-lg text-error">Không thể tải dữ liệu. Vui lòng tải lại trang sau ít phút.</div>`;
  }
});
