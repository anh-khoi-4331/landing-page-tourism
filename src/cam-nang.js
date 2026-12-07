let allNotes = [];

function getPriorityStyle(priority) {
  const p = (priority || '').toLowerCase();
  if (p.includes('bắt buộc')) {
    return 'bg-error text-on-error';
  }
  if (p.includes('quan trọng')) {
    return 'bg-accent text-on-accent';
  }
  if (p.includes('khuyến nghị')) {
    return 'bg-secondary text-on-secondary';
  }
  return 'bg-sun-tint text-on-sun-tint';
}

function getGroupIcon(group) {
  if (/Thời gian/i.test(group)) return 'wb_twilight';
  if (/Vật dụng/i.test(group)) return 'backpack';
  if (/Giao thông/i.test(group)) return 'directions_car';
  return 'health_and_safety';
}

function renderNotes(groupFilter) {
  const { escapeHtml } = window.SheetAPI;
  const grid = document.getElementById('notes-grid');
  if (!grid) return;

  const list =
    groupFilter === 'all' ? allNotes : allNotes.filter((n) => n.group === groupFilter);

  grid.innerHTML = list
    .map(
      (n) => `
      <article class="bg-surface-container border border-outline-variant rounded-xl p-4 sm:p-gutter-xl flex gap-3 sm:gap-gutter-lg items-start">
        <div class="w-12 h-12 rounded-xl bg-primary text-sun-gold flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-title-lg" aria-hidden="true">${getGroupIcon(n.group)}</span>
        </div>
        <div class="flex flex-col gap-gutter-xs flex-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-label text-label-sm text-secondary">${escapeHtml(n.group)}</span>
            <span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${getPriorityStyle(n.priority)}">${escapeHtml(n.priority)}</span>
          </div>
          <h3 class="font-headline text-title-lg text-primary">${escapeHtml(n.title)}</h3>
          <p class="text-body-md text-on-surface-variant text-pretty">${escapeHtml(n.content)}</p>
          ${n.note ? `<p class="font-label text-label-sm text-secondary pt-1">Ghi chú: ${escapeHtml(n.note)}</p>` : ''}
        </div>
      </article>
    `
    )
    .join('');
}

function renderNoteFilters(groups) {
  const { escapeHtml } = window.SheetAPI;
  const container = document.getElementById('notes-filters');
  if (!container) return;

  const activeCls = 'note-filter-btn px-gutter-lg py-2 rounded-full bg-accent text-on-accent font-label text-label-md cursor-pointer transition-colors';
  const inactiveCls = 'note-filter-btn px-gutter-lg py-2 rounded-full bg-surface-container text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-label-md cursor-pointer transition-colors';

  container.innerHTML = [
    `<button type="button" data-group="all" class="${activeCls}">Tất cả (${allNotes.length})</button>`,
    ...groups.map(
      (g) => `<button type="button" data-group="${escapeHtml(g)}" class="${inactiveCls}">${escapeHtml(g)}</button>`
    ),
  ].join('');

  container.querySelectorAll('.note-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.note-filter-btn').forEach((b) => (b.className = inactiveCls));
      btn.className = activeCls;
      renderNotes(btn.dataset.group);
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const { GIDS, fetchTab, extractRows } = window.SheetAPI;
    const table = await fetchTab(GIDS.notes);
    const rows = extractRows(table);

    allNotes = rows
      .filter((r) => /^\d+$/.test((r[0] || '').trim()))
      .map((r) => ({
        stt: r[0],
        group: r[1],
        title: r[2],
        content: r[3],
        priority: r[4],
        note: r[5],
      }));

    const groups = [...new Set(allNotes.map((n) => n.group).filter(Boolean))];
    renderNoteFilters(groups);
    renderNotes('all');
  } catch (err) {
    console.error(err);
    const grid = document.getElementById('notes-grid');
    if (grid) {
      grid.innerHTML = `<div class="col-span-full bg-surface-container border border-error rounded-xl p-gutter-xl text-error">Không thể tải dữ liệu. Vui lòng tải lại trang sau ít phút.</div>`;
    }
  }
});
