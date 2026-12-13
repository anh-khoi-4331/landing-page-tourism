(function () {
  const ADMIN_PIN = 'takbear2026';
  const AUTH_KEY = 'takbear_admin_unlocked';
  const HISTORY_KEY = 'takbear_admin_order_history';

  const TAB_TITLES = {
    overview: 'Tổng quan & Bảng giá',
    images: 'Kho ảnh Website (Google Drive)',
    content: 'Nội dung & Điểm đến',
    orders: 'Tra cứu Đơn hàng',
  };

  const state = {
    images: [],
    destinations: [],
    landmarks: [],
    notes: [],
    tiers: [],
    costItems: [],
    costMetrics: [],
    costTotals: { fc: '', vc: '' },
    imgFilter: 'all',
    imgSearch: '',
    contentType: 'destinations',
    contentSearch: '',
  };

  function parseVndNumber(val) {
    const digits = String(val || '').replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }

  function parseTour3N2DTiers(rows) {
    const tiers = [];
    let inTiers = false;
    for (const row of rows) {
      const col1 = (row[1] || '').trim();
      if (/^Quy mô đoàn$/i.test(col1)) {
        inTiers = true;
        continue;
      }
      if (inTiers && col1) {
        tiers.push({
          label: col1,
          pax: (row[2] || '').trim(),
          costPerPax: (row[6] || '').trim(),
          margin: (row[7] || '').trim(),
          sellingPrice: (row[8] || '').trim(),
        });
      }
    }
    return tiers;
  }

  function parsePricingBreakdown(rows) {
    const costItems = [];
    const costMetrics = [];
    let totalFc = '';
    let totalVc = '';

    for (const row of rows) {
      const [stt, costName, fc, vc, , colF, colG, colH] = row;
      if (stt && costName) {
        costItems.push({
          stt: String(stt).trim(),
          costName: String(costName).trim(),
          fc: String(fc || '').trim(),
          vc: String(vc || '').trim(),
        });
      } else if (!stt && !costName && (fc || vc)) {
        totalFc = String(fc || '').trim();
        totalVc = String(vc || '').trim();
      }

      if (colF && !/^CÁC THÔNG TIN KHÁC$/i.test(colF) && !/^Tên$/i.test(colF)) {
        costMetrics.push({
          label: String(colF).trim(),
          value: String(colH || colG || '').trim(),
        });
      }
    }

    return { costItems, costMetrics, totalFc, totalVc };
  }

  function initAuthGate() {
    const gate = document.getElementById('admin-auth-gate');
    const app = document.getElementById('admin-app');
    const form = document.getElementById('admin-login-form');
    const input = document.getElementById('admin-pin-input');
    const errorEl = document.getElementById('admin-auth-error');
    const logoutBtn = document.getElementById('admin-logout-btn');

    const showApp = () => {
      gate?.classList.add('hidden');
      app?.classList.remove('hidden');
      loadDashboardData();
    };

    if (sessionStorage.getItem(AUTH_KEY) === '1') {
      showApp();
    }

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if ((input?.value || '').trim() === ADMIN_PIN) {
        sessionStorage.setItem(AUTH_KEY, '1');
        errorEl?.classList.add('hidden');
        showApp();
      } else {
        errorEl?.classList.remove('hidden');
        input?.focus();
      }
    });

    logoutBtn?.addEventListener('click', () => {
      sessionStorage.removeItem(AUTH_KEY);
      app?.classList.add('hidden');
      gate?.classList.remove('hidden');
      if (input) input.value = '';
    });
  }

  function initNavigation() {
    const toggleBtn = document.getElementById('admin-mobile-toggle');
    const sidebarNav = document.getElementById('admin-sidebar-nav');
    const pageTitle = document.getElementById('admin-page-title');

    toggleBtn?.addEventListener('click', () => {
      const hidden = sidebarNav?.classList.toggle('hidden');
      toggleBtn.setAttribute('aria-expanded', String(!hidden));
    });

    document.querySelectorAll('.admin-sidebar-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.adminTab;
        if (!target) return;

        document.querySelectorAll('.admin-sidebar-link').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.classList.toggle('text-on-primary', !active);
        });

        document.querySelectorAll('.admin-tab-panel').forEach((panel) => {
          panel.classList.toggle('hidden', panel.id !== `tab-panel-${target}`);
        });

        if (pageTitle) {
          pageTitle.textContent = TAB_TITLES[target] || 'Quản trị';
        }

        if (window.innerWidth < 1024 && sidebarNav && !sidebarNav.classList.contains('hidden')) {
          sidebarNav.classList.add('hidden');
          toggleBtn?.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  function renderKpis() {
    const { destinations, landmarks, tiers, images, notes } = state;
    const withLink = images.filter((i) => i.hasLink).length;
    const missing = images.length - withLink;

    document.getElementById('kpi-destinations').textContent = String(destinations.length);
    document.getElementById('kpi-landmarks-sub').textContent = `${landmarks.length} địa danh thuyết minh`;

    document.getElementById('kpi-tiers').textContent = String(tiers.length);
    const lowest = tiers[tiers.length - 1]?.sellingPrice || '--';
    document.getElementById('kpi-price-sub').textContent = `Từ ${lowest}/khách`;

    document.getElementById('kpi-images').textContent = `${withLink}/${images.length}`;
    document.getElementById('kpi-images-sub').textContent =
      missing > 0 ? `Còn ${missing} ảnh thiếu link` : 'Đầy đủ tất cả ảnh';

    document.getElementById('kpi-notes').textContent = String(notes.length);
    const requiredCount = notes.filter((n) => /bắt buộc/i.test(n.priority)).length;
    document.getElementById('kpi-notes-sub').textContent = `${requiredCount} lưu ý bắt buộc`;
  }

  function renderOverview() {
    const { escapeHtml } = window.SheetAPI;
    const tbody = document.getElementById('admin-pricing-tbody');
    const chartEl = document.getElementById('admin-pricing-chart');
    if (!tbody || !chartEl) return;

    if (!state.tiers.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-on-surface-variant">Chưa có dữ liệu bảng giá.</td></tr>';
      chartEl.innerHTML = '';
      return;
    }

    tbody.innerHTML = state.tiers
      .map(
        (t) => `
      <tr class="hover:bg-surface/60">
        <td class="py-3 pr-3 font-label text-primary">${escapeHtml(t.label)}</td>
        <td class="py-3 px-3 text-on-surface-variant">${escapeHtml(t.pax)}</td>
        <td class="py-3 px-3 font-mono tabular-nums">${escapeHtml(t.costPerPax)}</td>
        <td class="py-3 px-3"><span class="px-2 py-0.5 rounded-full bg-forest-tint text-secondary font-label text-label-sm">${escapeHtml(t.margin)}</span></td>
        <td class="py-3 pl-3 text-right font-mono font-semibold text-primary tabular-nums">${escapeHtml(t.sellingPrice)}</td>
      </tr>
    `
      )
      .join('');

    const maxPrice = Math.max(...state.tiers.map((t) => parseVndNumber(t.sellingPrice)), 1);
    chartEl.innerHTML = state.tiers
      .map((t) => {
        const val = parseVndNumber(t.sellingPrice);
        const pct = Math.max(10, Math.round((val / maxPrice) * 100));
        return `
        <div class="flex flex-col gap-1">
          <div class="flex justify-between text-body-sm">
            <span class="font-label text-primary">${escapeHtml(t.label)} (${escapeHtml(t.pax)})</span>
            <span class="font-mono text-secondary tabular-nums">${escapeHtml(t.sellingPrice)}</span>
          </div>
          <div class="w-full h-3 rounded-full bg-surface-container-high overflow-hidden">
            <div class="admin-bar-fill h-full rounded-full bg-secondary" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
      })
      .join('');

    const totalsEl = document.getElementById('admin-cost-totals');
    const metricsEl = document.getElementById('admin-cost-metrics');
    const costTbody = document.getElementById('admin-cost-tbody');
    if (totalsEl) {
      totalsEl.textContent =
        state.costTotals.fc || state.costTotals.vc
          ? `Tổng FC: ${state.costTotals.fc || '0'} • VC/khách: ${state.costTotals.vc || '0'}`
          : 'Chưa có tổng FC/VC';
    }
    if (metricsEl) {
      metricsEl.innerHTML = state.costMetrics
        .map(
          (m) => `
        <div class="bg-surface border border-outline-variant rounded-xl p-3.5 flex flex-col gap-1">
          <span class="text-label-sm font-label text-on-surface-variant">${escapeHtml(m.label)}</span>
          <span class="font-mono text-title-md text-primary tabular-nums">${escapeHtml(m.value)}</span>
        </div>
      `
        )
        .join('');
    }
    if (costTbody) {
      costTbody.innerHTML = state.costItems.length
        ? state.costItems
            .map(
              (c) => `
            <tr class="hover:bg-surface/60">
              <td class="py-2.5 pr-3 font-mono text-on-surface-variant">${escapeHtml(c.stt)}</td>
              <td class="py-2.5 px-3 font-label text-primary">${escapeHtml(c.costName)}</td>
              <td class="py-2.5 px-3 text-right font-mono text-secondary tabular-nums">${escapeHtml(c.fc || '—')}</td>
              <td class="py-2.5 pl-3 text-right font-mono text-primary tabular-nums">${escapeHtml(c.vc || '—')}</td>
            </tr>
          `
            )
            .join('')
        : '<tr><td colspan="4" class="py-6 text-center text-on-surface-variant">Chưa có dữ liệu cấu trúc chi phí.</td></tr>';
    }
  }

  function renderImagesTab() {
    const { escapeHtml, getImageCandidates, applyImageWithFallback } = window.SheetAPI;
    const grid = document.getElementById('admin-images-grid');
    if (!grid) return;

    const q = state.imgSearch.trim().toLowerCase();
    const filtered = state.images.filter((item) => {
      if (state.imgFilter === 'has-link' && !item.hasLink) return false;
      if (state.imgFilter === 'missing' && item.hasLink) return false;
      if (q) {
        const hay = `${item.fileName} ${item.desc} ${item.pages}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div class="col-span-full py-8 text-center text-on-surface-variant">Không tìm thấy ảnh phù hợp.</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(
        (item, i) => `
      <article class="bg-surface-container border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between">
        <div class="relative h-44 bg-primary/10">
          <img id="admin-img-preview-${i}" alt="${escapeHtml(item.fileName)}" class="w-full h-full object-cover">
          <span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full font-label text-label-sm ${item.hasLink ? 'bg-secondary text-on-secondary' : 'bg-error text-on-error'}">
            ${item.hasLink ? 'Đã có link' : 'Thiếu link'}
          </span>
        </div>
        <div class="p-4 flex flex-col gap-1.5 flex-1">
          <div class="flex items-center justify-between gap-2">
            <code class="font-mono text-label-sm text-primary font-semibold break-all">${escapeHtml(item.fileName)}</code>
            <span class="text-label-sm text-on-surface-variant shrink-0">#${escapeHtml(item.stt)}</span>
          </div>
          <p class="text-body-sm text-on-surface-variant line-clamp-2">${escapeHtml(item.desc || 'Chưa có mô tả')}</p>
          <p class="text-label-sm text-secondary mt-auto pt-2 border-t border-outline-variant truncate">Trang: ${escapeHtml(item.pages || '--')}</p>
          ${item.hasLink ? `<a href="${escapeHtml(item.rawLink)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-label-sm font-label text-primary hover:text-secondary mt-1"><span>Mở file Drive</span><span class="material-symbols-outlined text-label-md" aria-hidden="true">open_in_new</span></a>` : ''}
        </div>
      </article>
    `
      )
      .join('');

    filtered.forEach((item, i) => {
      const img = document.getElementById(`admin-img-preview-${i}`);
      if (img) {
        applyImageWithFallback(img, getImageCandidates(item.rawLink), item.fileName);
      }
    });
  }

  function renderContentTab() {
    const { escapeHtml } = window.SheetAPI;
    const container = document.getElementById('admin-content-list');
    if (!container) return;

    const q = state.contentSearch.trim().toLowerCase();
    let items = [];

    if (state.contentType === 'destinations') {
      items = state.destinations
        .filter((d) => !q || `${d.name} ${d.cluster} ${d.location} ${d.highlight}`.toLowerCase().includes(q))
        .map(
          (d) => `
        <article class="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-forest-tint text-secondary font-label text-label-sm">${escapeHtml(d.cluster)}</span>
            <span class="font-mono text-label-sm text-on-surface-variant">STT #${escapeHtml(d.stt)}</span>
          </div>
          <h4 class="font-headline text-title-md text-primary">${escapeHtml(d.name)}</h4>
          <p class="text-body-sm text-secondary">${escapeHtml(d.location)}</p>
          <p class="text-body-sm text-on-surface-variant">${escapeHtml(d.highlight)}</p>
        </article>
      `
        );
    } else if (state.contentType === 'landmarks') {
      items = state.landmarks
        .filter((l) => !q || `${l.name} ${l.explanation} ${l.reason}`.toLowerCase().includes(q))
        .map(
          (l, idx) => `
        <article class="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <span class="font-mono text-label-sm text-secondary">Địa danh #${idx + 1}</span>
          <h4 class="font-headline text-title-md text-primary">${escapeHtml(l.name)}</h4>
          <p class="text-body-sm text-on-surface-variant line-clamp-4">${escapeHtml(l.explanation)}</p>
          ${l.reason ? `<p class="text-body-sm text-primary pt-2 border-t border-outline-variant"><strong>Thuyết minh:</strong> ${escapeHtml(l.reason)}</p>` : ''}
        </article>
      `
        );
    } else {
      items = state.notes
        .filter((n) => !q || `${n.title} ${n.group} ${n.content}`.toLowerCase().includes(q))
        .map(
          (n) => `
        <article class="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-label text-label-sm text-secondary">${escapeHtml(n.group)}</span>
            <span class="px-2.5 py-0.5 rounded-full bg-sun-tint text-on-sun-tint font-label text-label-sm">${escapeHtml(n.priority)}</span>
          </div>
          <h4 class="font-headline text-title-md text-primary">${escapeHtml(n.title)}</h4>
          <p class="text-body-sm text-on-surface-variant">${escapeHtml(n.content)}</p>
        </article>
      `
        );
    }

    container.innerHTML = items.length
      ? items.join('')
      : '<div class="col-span-full py-8 text-center text-on-surface-variant">Không có mục nào khớp với từ khóa.</div>';
  }

  function renderOrderHistory() {
    const { escapeHtml } = window.SheetAPI;
    const el = document.getElementById('admin-order-history');
    if (!el) return;

    let history = [];
    try {
      history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch (_e) {
      history = [];
    }

    if (!history.length) {
      el.innerHTML = '<p class="text-body-sm text-on-surface-variant">Chưa có đơn hàng nào được tra cứu trong phiên này.</p>';
      return;
    }

    el.innerHTML = history
      .map(
        (o) => `
      <div class="p-3.5 rounded-xl bg-surface border border-outline-variant flex flex-col gap-1 text-body-sm">
        <div class="flex items-center justify-between gap-2">
          <strong class="font-mono text-primary">${escapeHtml(o.customerCode)} — ${escapeHtml(o.customerName)}</strong>
          <span class="px-2 py-0.5 rounded bg-forest-tint text-secondary font-label text-label-sm">${escapeHtml(o.orderStatus || 'Chờ xác nhận')}</span>
        </div>
        <div class="text-on-surface-variant">${escapeHtml(o.product)} • SL: ${escapeHtml(o.quantity)} • Tổng: <strong class="text-primary">${escapeHtml(o.totalAmount)}</strong></div>
        <div class="text-label-sm text-secondary">Thanh toán: ${escapeHtml(o.paymentMethod)} (${escapeHtml(o.paymentStatus)})</div>
      </div>
    `
      )
      .join('');
  }

  function initFiltersAndForms() {
    const activePill = 'px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-md cursor-pointer';
    const inactivePill = 'px-4 py-2 rounded-full bg-surface text-on-surface-variant border border-outline-variant font-label text-label-md cursor-pointer';

    document.querySelectorAll('.admin-img-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.admin-img-filter').forEach((b) => (b.className = `admin-img-filter ${inactivePill}`));
        btn.className = `admin-img-filter ${activePill}`;
        state.imgFilter = btn.dataset.imgFilter || 'all';
        renderImagesTab();
      });
    });

    document.getElementById('admin-img-search')?.addEventListener('input', (e) => {
      state.imgSearch = e.target.value || '';
      renderImagesTab();
    });

    document.querySelectorAll('.admin-content-subtab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.admin-content-subtab').forEach((b) => (b.className = `admin-content-subtab ${inactivePill}`));
        btn.className = `admin-content-subtab ${activePill}`;
        state.contentType = btn.dataset.contentType || 'destinations';
        renderContentTab();
      });
    });

    document.getElementById('admin-content-search')?.addEventListener('input', (e) => {
      state.contentSearch = e.target.value || '';
      renderContentTab();
    });

    document.getElementById('admin-refresh-btn')?.addEventListener('click', () => {
      window.SheetAPI.clearCache();
      loadDashboardData();
    });

    const lookupForm = document.getElementById('admin-order-lookup-form');
    const lookupResult = document.getElementById('admin-lookup-result');
    lookupForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = (document.getElementById('admin-lookup-phone')?.value || '').trim();
      const code = (document.getElementById('admin-lookup-code')?.value || '').trim();
      if (!phone || !code || !lookupResult) return;

      lookupResult.textContent = 'Đang tra cứu...';
      try {
        const { lookupOrder, escapeHtml } = window.SheetAPI;
        const orders = await lookupOrder(phone, code);
        if (!orders.length) {
          lookupResult.innerHTML = '<p class="text-error font-label">Không tìm thấy đơn hàng khớp SĐT và Mã KH này.</p>';
          return;
        }

        lookupResult.innerHTML = orders
          .map(
            (o) => `
          <div class="mt-2 p-3.5 rounded-xl bg-forest-tint border border-secondary flex flex-col gap-1">
            <div class="flex justify-between gap-2">
              <strong class="font-mono text-primary">${escapeHtml(o.customerCode)} — ${escapeHtml(o.customerName)}</strong>
              <span class="px-2 py-0.5 rounded bg-primary text-on-primary text-label-sm">${escapeHtml(o.orderStatus || 'Chờ xác nhận')}</span>
            </div>
            <span>${escapeHtml(o.product)} (SL: ${escapeHtml(o.quantity)}) • ${escapeHtml(o.totalAmount)}</span>
            <span>${escapeHtml(o.paymentMethod)} — <strong>${escapeHtml(o.paymentStatus)}</strong></span>
          </div>
        `
          )
          .join('');

        let history = [];
        try {
          history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
        } catch (_err) {
          history = [];
        }
        const merged = [...orders, ...history.filter((h) => !orders.some((o) => o.customerCode === h.customerCode))].slice(0, 15);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(merged));
        renderOrderHistory();
      } catch (err) {
        console.error(err);
        lookupResult.innerHTML = `<p class="text-error font-label">${window.SheetAPI.escapeHtml(err.message || 'Lỗi tra cứu đơn hàng.')}</p>`;
      }
    });

    document.getElementById('admin-clear-history')?.addEventListener('click', () => {
      localStorage.removeItem(HISTORY_KEY);
      renderOrderHistory();
    });
  }

  async function loadDashboardData() {
    const statusEl = document.getElementById('admin-sync-status');
    if (statusEl) statusEl.textContent = 'Đang đồng bộ dữ liệu từ Google Sheet...';

    try {
      const { GIDS, fetchTab, extractRows } = window.SheetAPI;
      const [tImages, tDest, tLandmarks, tNotes, t3n2d, tPricing] = await Promise.all([
        fetchTab(GIDS.images),
        fetchTab(GIDS.destinations),
        fetchTab(GIDS.landmarks),
        fetchTab(GIDS.notes),
        fetchTab(GIDS.tour3n2d),
        fetchTab(GIDS.pricing),
      ]);

      state.images = extractRows(tImages)
        .filter((r) => (r[1] || '').trim())
        .map((r) => ({
          stt: (r[0] || '').trim(),
          fileName: (r[1] || '').trim(),
          desc: (r[2] || '').trim(),
          pages: (r[3] || '').trim(),
          rawLink: (r[4] || '').trim(),
          hasLink: Boolean((r[4] || '').trim()),
        }));

      state.destinations = extractRows(tDest)
        .filter((r) => /^\d+$/.test((r[0] || '').trim()))
        .map((r) => ({
          stt: r[0],
          cluster: r[1],
          name: r[2],
          location: r[3],
          highlight: r[4],
        }));

      state.landmarks = extractRows(tLandmarks)
        .filter((r) => (r[1] || '').trim() && (r[2] || '').trim())
        .map((r) => ({
          name: r[1],
          explanation: (r[2] || '').replace(/\[\d+\]/g, '').trim(),
          reason: (r[3] || '').trim(),
        }));

      state.notes = extractRows(tNotes)
        .filter((r) => /^\d+$/.test((r[0] || '').trim()))
        .map((r) => ({
          stt: r[0],
          group: r[1],
          title: r[2],
          content: r[3],
          priority: r[4],
        }));

      state.tiers = parseTour3N2DTiers(extractRows(t3n2d));
      const parsedCost = parsePricingBreakdown(extractRows(tPricing));
      state.costItems = parsedCost.costItems;
      state.costMetrics = parsedCost.costMetrics;
      state.costTotals = { fc: parsedCost.totalFc, vc: parsedCost.totalVc };

      renderKpis();
      renderOverview();
      renderImagesTab();
      renderContentTab();
      renderOrderHistory();

      if (statusEl) {
        const now = new Date().toLocaleTimeString('vi-VN');
        statusEl.textContent = `Đã đồng bộ Google Sheet lúc ${now}`;
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu Admin:', err);
      if (statusEl) {
        statusEl.textContent = 'Không thể đồng bộ Google Sheet. Vui lòng kiểm tra kết nối mạng.';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFiltersAndForms();
    initAuthGate();
  });
})();

