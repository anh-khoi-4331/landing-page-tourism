const LANDMARK_IMAGES = [
  '../assets/images/hero_tadung_aerial.jpg',
  '../assets/images/gallery_sunrise_lake.jpg',
  '../assets/images/dest_lieng_nung.jpg',
  '../assets/images/about_primeval_forest.jpg',
  '../assets/images/about_mnong_culture.jpg',
];

const DEST_IMAGE_RULES = [
  [/Hồ Tà Đùng/i, '../assets/images/hero_tadung_aerial.jpg'],
  [/Khu du lịch Tà Đùng|Cầu kính/i, '../assets/images/dest_glass_bridge.jpg'],
  [/Bến thuyền/i, '../assets/images/exp_sup_paddling.jpg'],
  [/Topview|Chú Đông/i, '../assets/images/exp_cloud_hunting.jpg'],
  [/Vườn quốc gia|Cây Đa/i, '../assets/images/about_primeval_forest.jpg'],
  [/Liêng Nung/i, '../assets/images/dest_lieng_nung.jpg'],
  [/Thác/i, '../assets/images/gallery_mist_trail.jpg'],
  [/Chợ phiên|M'Nông|S'tiêng|Bom Bo|Âm thanh/i, '../assets/images/about_mnong_culture.jpg'],
];

function pickDestImage(name) {
  for (const [pattern, path] of DEST_IMAGE_RULES) {
    if (pattern.test(name)) return path;
  }
  return '../assets/images/exp_pine_camping.jpg';
}

function renderLandmarks(rows) {
  const { escapeHtml } = window.SheetAPI;
  const items = rows.filter((r) => (r[1] || '').trim() && (r[2] || '').trim());

  return items
    .map((r, idx) => {
      const name = r[1];
      const explanation = (r[2] || '').replace(/\[\d+\]/g, '').trim();
      const reason = (r[3] || '').trim();
      const imgSrc = LANDMARK_IMAGES[idx % LANDMARK_IMAGES.length];

      const paragraphs = explanation
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const isHeading = line.endsWith(':') && line.length < 100;
          return isHeading
            ? `<h4 class="font-label text-title-md text-primary mt-2">${escapeHtml(line)}</h4>`
            : `<p class="text-body-md text-on-surface-variant text-pretty">${escapeHtml(line)}</p>`;
        })
        .join('');

      return `
        <article class="bg-surface-container border border-outline-variant rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div class="lg:col-span-4 relative min-h-[240px]">
            <img src="${imgSrc}" alt="${escapeHtml(name)}" class="w-full h-full object-cover">
          </div>
          <div class="lg:col-span-8 p-4 sm:p-gutter-xl flex flex-col gap-gutter-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-label-md text-secondary">Địa danh #${idx + 1}</span>
              <h3 class="font-headline text-headline-md text-primary w-full">${escapeHtml(name)}</h3>
            </div>
            <div class="flex flex-col gap-1.5">${paragraphs}</div>
            ${reason ? `
              <div class="mt-2 p-gutter-md rounded-xl bg-forest-tint border border-outline-variant text-body-sm text-primary">
                <strong class="font-label">Góc độ thuyết minh:</strong> ${escapeHtml(reason)}
              </div>
            ` : ''}
          </div>
        </article>
      `;
    })
    .join('');
}

let allDestinations = [];

function renderDestinations(filterCluster) {
  const { escapeHtml } = window.SheetAPI;
  const grid = document.getElementById('destinations-grid');
  if (!grid) return;

  const filtered =
    filterCluster === 'all'
      ? allDestinations
      : allDestinations.filter((d) => d.cluster === filterCluster);

  grid.innerHTML = filtered
    .map(
      (d) => `
      <article data-component-id="card-action" data-component-type="card" data-component-variant="action" class="destination-card h-full bg-surface border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between">
        <div>
          <img src="${pickDestImage(d.name)}" alt="${escapeHtml(d.name)}" class="w-full h-52 object-cover">
          <div class="p-gutter-lg flex flex-col gap-gutter-sm">
            <span class="inline-block w-fit px-2.5 py-1 rounded-full bg-forest-tint text-secondary font-label text-label-sm">${escapeHtml(d.cluster)}</span>
            <h3 class="font-headline text-title-lg text-primary">${escapeHtml(d.name)}</h3>
            <p class="text-body-sm text-secondary inline-flex items-start gap-1">
              <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">location_on</span>
              <span>${escapeHtml(d.location)}</span>
            </p>
            <p class="text-body-md text-on-surface-variant text-pretty">${escapeHtml(d.highlight)}</p>
            <p class="text-body-sm text-primary"><strong class="font-label">Trải nghiệm:</strong> ${escapeHtml(d.activities)}</p>
            ${d.note ? `<p class="text-body-sm text-on-surface-variant italic">${escapeHtml(d.note)}</p>` : ''}
          </div>
        </div>
        <footer class="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-outline-variant">
          <a href="dich-vu.html#dat-tour" class="inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary hover:text-primary transition-colors">
            <span>Đặt tour ghé điểm này</span>
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </a>
        </footer>
      </article>
    `
    )
    .join('');
}

function renderFilterButtons(clusters) {
  const { escapeHtml } = window.SheetAPI;
  const container = document.getElementById('destination-filters');
  if (!container) return;

  const activeCls = 'dest-filter-btn px-gutter-lg py-2 rounded-full bg-accent text-on-accent font-label text-label-md cursor-pointer transition-colors';
  const inactiveCls = 'dest-filter-btn px-gutter-lg py-2 rounded-full bg-surface text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-label-md cursor-pointer transition-colors';

  const buttons = [
    `<button type="button" data-cluster="all" class="${activeCls}">Tất cả (${allDestinations.length})</button>`,
    ...clusters.map(
      (c) => `<button type="button" data-cluster="${escapeHtml(c)}" class="${inactiveCls}">${escapeHtml(c)}</button>`
    ),
  ];

  container.innerHTML = buttons.join('');
  container.querySelectorAll('.dest-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.dest-filter-btn').forEach((b) => (b.className = inactiveCls));
      btn.className = activeCls;
      renderDestinations(btn.dataset.cluster);
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const { GIDS, fetchTab, extractRows, escapeHtml } = window.SheetAPI;
    const [landmarksTable, destTable] = await Promise.all([
      fetchTab(GIDS.landmarks),
      fetchTab(GIDS.destinations),
    ]);

    const landmarksEl = document.getElementById('landmarks-list');
    if (landmarksEl) {
      landmarksEl.innerHTML = renderLandmarks(extractRows(landmarksTable));
    }

    const destRows = extractRows(destTable);
    const statRow = destRows[0] || [];
    const statsEl = document.getElementById('destination-stats');
    if (statsEl) {
      statsEl.innerHTML = statRow
        .slice(2, 6)
        .filter(Boolean)
        .map((s) => `<span class="px-3 py-1 rounded-full bg-surface border border-outline-variant text-label-sm text-primary">${escapeHtml(s)}</span>`)
        .join('');
    }

    allDestinations = destRows
      .filter((r) => /^\d+$/.test((r[0] || '').trim()))
      .map((r) => ({
        stt: r[0],
        cluster: r[1],
        name: r[2],
        location: r[3],
        highlight: r[4],
        activities: r[5],
        note: r[6],
      }));

    const clusters = [...new Set(allDestinations.map((d) => d.cluster).filter(Boolean))];
    renderFilterButtons(clusters);
    renderDestinations('all');
  } catch (err) {
    console.error(err);
    const errBox = `<div class="bg-surface border border-error rounded-xl p-gutter-lg text-error">Không thể tải dữ liệu từ Google Sheet: ${err.message}</div>`;
    const lEl = document.getElementById('landmarks-list');
    const dEl = document.getElementById('destinations-grid');
    if (lEl) lEl.innerHTML = errBox;
    if (dEl) dEl.innerHTML = errBox;
  }
});
