function switchTourTab(tabKey) {
  const keys = ['2n1d', '3n2d', 'pricing'];
  const activeClasses = 'px-2 sm:px-gutter-lg py-2 sm:py-2.5 rounded-md bg-accent text-on-accent font-label text-label-md sm:text-label-lg text-center transition-colors duration-state-change cursor-pointer';
  const inactiveClasses = 'px-2 sm:px-gutter-lg py-2 sm:py-2.5 rounded-md text-on-surface-variant hover:text-primary font-label text-label-md sm:text-label-lg text-center transition-colors duration-state-change cursor-pointer';

  keys.forEach((key) => {
    const tab = document.getElementById(`tab-${key}`);
    const panel = document.getElementById(`panel-${key}`);
    if (!tab || !panel) return;
    const isActive = key === tabKey;
    tab.setAttribute('aria-selected', String(isActive));
    tab.setAttribute('tabindex', isActive ? '0' : '-1');
    tab.className = isActive ? activeClasses : inactiveClasses;
    panel.classList.toggle('hidden', !isActive);
  });
}

window.switchTourTab = switchTourTab;

function parseTourRows(rows) {
  const scheduleDays = [];
  const otherCosts = [];
  const groupTiers = [];
  let currentDay = 'Ngày 1';
  let mode = 'schedule';
  let totals = { fc: '', vc: '', note: '' };

  for (const row of rows) {
    const [stt, dayCol, timeCol, location, activity, transport, costName, fc, vc, note] = row;
    const dayText = (dayCol || '').trim();
    const timeText = (timeCol || '').trim();

    if (/^Quy mô đoàn$/i.test(dayText)) {
      mode = 'tiers';
      continue;
    }

    if (mode === 'tiers') {
      if (dayText) {
        groupTiers.push({
          label: dayText,
          pax: timeText,
          totalFc: location || '',
          fcPerPax: activity || '',
          vcPerPax: transport || '',
          costPerPax: costName || '',
          margin: fc || '',
          sellingPrice: vc || '',
          note: note || '',
        });
      }
      continue;
    }

    if (/^CÁC CHI PHÍ KHÁC$/i.test(timeText) || /^Chi phí khác$/i.test(dayText)) {
      mode = 'other';
    }

    if (!stt && !dayText && !timeText && !location && !activity && !costName && (fc || vc)) {
      totals = { fc: fc || '', vc: vc || '', note: note || '' };
      continue;
    }

    const item = {
      stt: stt || '',
      day: dayText || currentDay,
      time: timeText,
      location: location || '',
      activity: (activity || '').trim(),
      transport: transport || '',
      costName: costName || '',
      fc: fc || '',
      vc: vc || '',
      note: note || '',
    };

    if (mode === 'other') {
      if (item.costName || item.activity || item.fc || item.vc) {
        otherCosts.push(item);
      }
      continue;
    }

    if (dayText) {
      currentDay = dayText;
      item.day = currentDay;
    }

    if (item.location || item.activity || item.time || item.costName) {
      scheduleDays.push(item);
    }
  }

  return { scheduleDays, otherCosts, groupTiers, totals };
}

function renderScheduleHtml(title, subtitle, parsed) {
  const { escapeHtml, formatNoteHtml } = window.SheetAPI;
  const groups = new Map();

  for (const item of parsed.scheduleDays) {
    if (!groups.has(item.day)) groups.set(item.day, []);
    groups.get(item.day).push(item);
  }

  let html = `
    <div class="bg-surface-container border border-outline-variant rounded-2xl p-4 sm:p-gutter-xl flex flex-col gap-gutter-lg">
      <div class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div>
          <h3 class="font-headline text-headline-md text-primary">${escapeHtml(title)}</h3>
          <p class="text-body-sm text-secondary">${escapeHtml(subtitle)}</p>
        </div>
        <span class="px-gutter-md py-1.5 rounded-full bg-sun-tint text-on-sun-tint font-label text-label-md">Đồng bộ Google Sheet</span>
      </div>
  `;

  for (const [dayName, items] of groups.entries()) {
    html += `
      <div class="flex flex-col gap-gutter-md">
        <h4 class="font-headline text-title-lg text-primary flex items-center gap-gutter-sm">
          <span class="w-2.5 h-2.5 rounded-full bg-accent"></span>
          <span>${escapeHtml(dayName)}</span>
        </h4>
        <ol class="flex flex-col gap-gutter-md border-l-2 border-secondary pl-3 sm:pl-gutter-lg">
    `;

    for (const item of items) {
      const priceBadges = [];
      if (item.fc) priceBadges.push(`<span class="px-2 py-0.5 rounded bg-sun-tint text-on-sun-tint font-mono text-label-sm">FC: ${escapeHtml(item.fc)}</span>`);
      if (item.vc) priceBadges.push(`<span class="px-2 py-0.5 rounded bg-forest-tint text-primary font-mono text-label-sm">VC: ${escapeHtml(item.vc)}</span>`);
      if (item.transport) priceBadges.push(`<span class="px-2 py-0.5 rounded bg-surface text-on-surface-variant border border-outline-variant text-label-sm">${escapeHtml(item.transport)}</span>`);

      const noteHtml = formatNoteHtml(item.note);

      html += `
        <li class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-gutter-xs">
          <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span class="font-mono text-label-md text-secondary tabular-nums">${escapeHtml(item.time || item.day)}</span>
            <div class="flex flex-wrap gap-1.5">${priceBadges.join('')}</div>
          </div>
          ${item.location ? `<p class="font-label text-title-md text-primary">${escapeHtml(item.location)}</p>` : ''}
          ${item.activity ? `<p class="text-body-md text-on-surface-variant whitespace-pre-line">${escapeHtml(item.activity)}</p>` : ''}
          ${item.costName ? `<p class="text-body-sm text-secondary">Hạng mục: ${escapeHtml(item.costName.replace(/\n/g, ' • '))}</p>` : ''}
          ${noteHtml ? `<p class="text-body-sm text-on-surface-variant pt-1 border-t border-outline-variant/60">${noteHtml}</p>` : ''}
        </li>
      `;
    }

    html += `</ol></div>`;
  }

  if (parsed.otherCosts.length > 0) {
    html += `
      <div class="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
        <h4 class="font-headline text-title-lg text-primary">Chi phí vận hành &amp; Dịch vụ đi kèm</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          ${parsed.otherCosts.map((c) => `
            <div class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-1">
              <p class="font-label text-label-md text-primary">${escapeHtml(c.costName || c.activity)}</p>
              ${c.activity && c.costName ? `<p class="text-body-sm text-on-surface-variant">${escapeHtml(c.activity)}</p>` : ''}
              <div class="flex flex-wrap gap-2 pt-1">
                ${c.fc ? `<span class="font-mono text-label-sm text-secondary">FC: ${escapeHtml(c.fc)}</span>` : ''}
                ${c.vc ? `<span class="font-mono text-label-sm text-primary">VC: ${escapeHtml(c.vc)}</span>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  html += `</div>`;

  if (parsed.groupTiers.length > 0) {
    html += `
      <div class="bg-surface-container border border-outline-variant rounded-2xl p-gutter-xl flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h3 class="font-headline text-headline-md text-primary">Bảng Giá Ước Tính Theo Quy Mô Đoàn (3N2Đ)</h3>
          ${parsed.totals.fc ? `<span class="font-mono text-body-sm text-secondary">Tổng FC: ${escapeHtml(parsed.totals.fc)} • VC/khách: ${escapeHtml(parsed.totals.vc)}</span>` : ''}
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          ${parsed.groupTiers.map((tier) => `
            <article class="bg-surface border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
              <div>
                <span class="font-label text-label-sm text-secondary uppercase">${escapeHtml(tier.label)} (${escapeHtml(tier.pax)} khách)</span>
                <p class="font-mono text-headline-md text-primary mt-1">${escapeHtml(tier.sellingPrice || tier.costPerPax)}</p>
                <p class="text-body-sm text-on-surface-variant mt-1">Giá thành: ${escapeHtml(tier.costPerPax)} • Biên LN: ${escapeHtml(tier.margin)}</p>
              </div>
              <p class="text-body-sm text-secondary border-t border-outline-variant pt-2">${escapeHtml(tier.note)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  return html;
}

function parsePricingSheet(rows) {
  const items = [];
  const metrics = [];
  let totalFc = '';
  let totalVc = '';

  for (const row of rows) {
    const [stt, costName, fc, vc, , colF, colG, colH] = row;

    if (stt && costName) {
      items.push({
        stt,
        costName,
        fc: fc || '',
        vc: vc || '',
      });
    } else if (!stt && !costName && (fc || vc)) {
      totalFc = fc || '';
      totalVc = vc || '';
    }

    if (colF && !/^CÁC THÔNG TIN KHÁC$/i.test(colF) && !/^Tên$/i.test(colF)) {
      metrics.push({
        label: colF,
        formula: colG || '',
        value: colH || colG || '',
      });
    }
  }

  return { items, metrics, totalFc, totalVc };
}

function renderPricingHtml(pricing) {
  const { escapeHtml } = window.SheetAPI;

  const summaryCards = pricing.metrics
    .filter((m) => m.value)
    .map((m) => `
      <div class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-1">
        <span class="font-label text-label-sm text-secondary">${escapeHtml(m.label)}</span>
        <span class="font-mono text-title-lg text-primary tabular-nums">${escapeHtml(m.value)}</span>
        ${m.formula && m.formula !== m.value ? `<span class="text-body-sm text-on-surface-variant">${escapeHtml(m.formula)}</span>` : ''}
      </div>
    `)
    .join('');

  const rowsHtml = pricing.items
    .map((item) => `
      <tr class="border-b border-outline-variant hover:bg-surface-container/60">
        <td class="py-2.5 px-3 font-mono text-body-sm text-secondary">${escapeHtml(item.stt)}</td>
        <td class="py-2.5 px-3 text-body-md text-primary">${escapeHtml(item.costName)}</td>
        <td class="py-2.5 px-3 font-mono text-body-sm text-right text-on-surface tabular-nums">${escapeHtml(item.fc || '—')}</td>
        <td class="py-2.5 px-3 font-mono text-body-sm text-right text-primary tabular-nums">${escapeHtml(item.vc || '—')}</td>
      </tr>
    `)
    .join('');

  return `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
      ${summaryCards}
    </div>
    <div class="bg-surface-container border border-outline-variant rounded-2xl p-4 sm:p-gutter-xl flex flex-col gap-gutter-md">
      <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h3 class="font-headline text-headline-md text-primary">Chi Tiết Dự Toán Tour 3N2Đ (TAKBEARTRAVEL)</h3>
        <span class="font-mono text-body-sm text-secondary">Tổng FC: ${escapeHtml(pricing.totalFc)} • Tổng VC/khách: ${escapeHtml(pricing.totalVc)}</span>
      </div>
      <div class="w-full overflow-x-auto">
        <table class="w-full min-w-[540px] text-left border-collapse">
          <thead>
            <tr class="border-b-2 border-primary text-label-md text-primary">
              <th class="py-2.5 px-3">STT</th>
              <th class="py-2.5 px-3">Hạng mục chi phí</th>
              <th class="py-2.5 px-3 text-right">Chi phí cố định (FC)</th>
              <th class="py-2.5 px-3 text-right">Biến phí / khách (VC)</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderBookingSummary(tiers, pricing) {
  const { escapeHtml } = window.SheetAPI;
  const gbMetric = pricing.metrics.find((m) => /Giá bán/i.test(m.label));
  const cards = [];

  if (gbMetric) {
    cards.push(`
      <div class="bg-surface border-2 border-accent rounded-xl p-gutter-lg flex items-center justify-between gap-gutter-md">
        <div>
          <span class="font-label text-label-sm text-secondary uppercase">Giá bán chuẩn (14 khách • Đã gồm VAT)</span>
          <h3 class="font-headline text-title-lg text-primary">Tour Khám Phá Tà Đùng 3N2Đ</h3>
        </div>
        <span class="font-mono text-headline-md text-primary tabular-nums">${escapeHtml(gbMetric.value)}</span>
      </div>
    `);
  }

  for (const tier of tiers) {
    cards.push(`
      <div class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex items-center justify-between gap-gutter-md">
        <div>
          <p class="font-label text-title-md text-primary">${escapeHtml(tier.label)} (${escapeHtml(tier.pax)} khách)</p>
          <p class="text-body-sm text-on-surface-variant">${escapeHtml(tier.note)}</p>
        </div>
        <span class="font-mono text-title-lg text-secondary tabular-nums shrink-0">${escapeHtml(tier.sellingPrice || tier.costPerPax)}</span>
      </div>
    `);
  }

  return cards.join('');
}

function parseVndNumber(str) {
  const digits = String(str || '').replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function formatVnd(amount) {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} đ`;
}

function updateBookingPricePreview() {
  const selectEl = document.getElementById('booking-tour-select');
  const qtyEl = document.getElementById('booking-qty');
  const unitEl = document.getElementById('booking-unit-price');
  const totalEl = document.getElementById('booking-total-amount');
  const methodEl = document.getElementById('booking-payment-method');
  const bankInfoEl = document.getElementById('bank-transfer-info');
  if (!selectEl || !qtyEl || !unitEl || !totalEl) return;

  const selectedOption = selectEl.options[selectEl.selectedIndex];
  const unitPrice = Number(selectedOption?.dataset?.price || 0);
  const qty = Math.max(1, Number(qtyEl.value || 1));
  const total = unitPrice * qty;

  unitEl.textContent = unitPrice > 0 ? formatVnd(unitPrice) : 'Liên hệ báo giá';
  totalEl.textContent = unitPrice > 0 ? formatVnd(total) : 'Báo giá theo đoàn';

  if (bankInfoEl && methodEl) {
    bankInfoEl.classList.toggle('hidden', methodEl.value !== 'Chuyển khoản ngân hàng');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTourTab(btn.dataset.tab));
  });

  const selectEl = document.getElementById('booking-tour-select');
  const qtyEl = document.getElementById('booking-qty');
  const methodEl = document.getElementById('booking-payment-method');
  const phoneInput = document.querySelector('#booking-form input[name="phone"]');
  const transferPreview = document.getElementById('transfer-note-preview');

  if (selectEl) selectEl.addEventListener('change', updateBookingPricePreview);
  if (qtyEl) qtyEl.addEventListener('input', updateBookingPricePreview);
  if (methodEl) methodEl.addEventListener('change', updateBookingPricePreview);
  if (phoneInput && transferPreview) {
    phoneInput.addEventListener('input', () => {
      const p = phoneInput.value.trim();
      transferPreview.textContent = p ? `TAKBEAR ${p}` : 'TAKBEAR + SĐT';
    });
  }
  updateBookingPricePreview();

  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('booking-success');
  const bookingSuccessText = document.getElementById('booking-success-text');
  const submitBtn = document.getElementById('booking-submit-btn');

  if (bookingForm && bookingSuccess) {
    bookingForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(bookingForm);
      const selectedOption = selectEl?.options[selectEl.selectedIndex];
      const unitPrice = Number(selectedOption?.dataset?.price || 0);
      const quantity = Math.max(1, Number(formData.get('guests') || 1));
      const totalAmount = unitPrice * quantity;
      const alreadyPaid = Boolean(formData.get('alreadyPaid'));

      const now = new Date();
      const orderDate = now.toLocaleDateString('vi-VN');
      const customerCode = `TB-${String(now.getTime()).slice(-6)}`;
      const departureDate = formData.get('departureDate') || '';
      const extraNote = String(formData.get('notes') || '').trim();
      const combinedNote = [
        departureDate ? `Ngày khởi hành: ${departureDate}` : '',
        extraNote,
      ]
        .filter(Boolean)
        .join(' | ');

      const payload = {
        customerCode,
        customerName: String(formData.get('fullName') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        address: String(formData.get('address') || '').trim(),
        orderDate,
        product: String(formData.get('tourPackage') || '').trim(),
        quantity,
        unitPrice,
        totalAmount,
        paymentMethod: String(formData.get('paymentMethod') || '').trim(),
        paymentStatus: alreadyPaid ? 'Đã thanh toán' : 'Chờ thanh toán',
        orderStatus: 'Chờ xác nhận',
        note: combinedNote,
      };

      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await window.SheetAPI.submitOrder(payload);
        bookingSuccess.classList.remove('hidden');
        if (bookingSuccessText) {
          bookingSuccessText.textContent = res.syncedToSheet
            ? `Đã lưu đơn ${customerCode} thành công vào tab "Đơn hàng Website"! Tổng tiền: ${formatVnd(totalAmount)}.`
            : `Đã ghi nhận đơn ${customerCode} (${formatVnd(totalAmount)}). Để tự động ghi vào Google Sheet "Đơn hàng Website", hãy dán URL Apps Script vào ORDER_WEBAPP_URL trong src/sheets-api.js.`;
        }
        bookingForm.reset();
        updateBookingPricePreview();
      } catch (err) {
        bookingSuccess.classList.remove('hidden');
        if (bookingSuccessText) {
          bookingSuccessText.textContent = `Lỗi khi ghi đơn hàng: ${err.message}`;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const lookupForm = document.getElementById('order-lookup-form');
  const lookupInput = document.getElementById('order-lookup-input');
  const lookupResult = document.getElementById('order-lookup-result');
  if (lookupForm && lookupInput && lookupResult) {
    lookupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const query = lookupInput.value.trim().toLowerCase();
      if (!query) return;

      lookupResult.textContent = 'Đang tra cứu từ Đơn hàng Website...';
      try {
        const { fetchOrders, escapeHtml } = window.SheetAPI;
        const orders = await fetchOrders(true);
        const matches = orders.filter(
          (o) =>
            o.phone.toLowerCase().includes(query) ||
            o.customerCode.toLowerCase().includes(query)
        );

        if (matches.length === 0) {
          lookupResult.textContent = 'Không tìm thấy đơn hàng khớp với SĐT hoặc Mã khách hàng này.';
          return;
        }

        lookupResult.innerHTML = matches
          .map(
            (o) => `
            <div class="mt-2 p-gutter-md rounded-md bg-primary-container border border-secondary flex flex-col gap-1">
              <div class="flex flex-wrap justify-between gap-2">
                <strong class="text-sun-gold font-mono">${escapeHtml(o.customerCode)} — ${escapeHtml(o.customerName)}</strong>
                <span class="px-2 py-0.5 rounded bg-secondary text-on-secondary text-label-sm">${escapeHtml(o.orderStatus || 'Chờ xác nhận')}</span>
              </div>
              <span>Gói: ${escapeHtml(o.product)} (SL: ${escapeHtml(o.quantity)}) • Tổng: ${escapeHtml(o.totalAmount)}</span>
              <span>Thanh toán: ${escapeHtml(o.paymentMethod)} — <strong>${escapeHtml(o.paymentStatus)}</strong></span>
            </div>
          `
          )
          .join('');
      } catch (err) {
        lookupResult.textContent = `Không thể tra cứu đơn hàng: ${err.message}`;
      }
    });
  }

  try {
    const { GIDS, fetchTab, extractRows } = window.SheetAPI;
    const [t2n1d, t3n2d, tPricing] = await Promise.all([
      fetchTab(GIDS.tour2n1d),
      fetchTab(GIDS.tour3n2d),
      fetchTab(GIDS.pricing),
    ]);

    const parsed2n1d = parseTourRows(extractRows(t2n1d));
    const parsed3n2d = parseTourRows(extractRows(t3n2d));
    const parsedPricing = parsePricingSheet(extractRows(tPricing));

    const el2n1d = document.getElementById('tour-2n1d-content');
    if (el2n1d) {
      el2n1d.innerHTML = renderScheduleHtml(
        'Lịch Trình Tour 2N1Đ TP.HCM – Tà Đùng',
        'Doanh nghiệp: Công ty TNHH Du lịch & Lữ hành TAKBEARTRAVEL',
        parsed2n1d
      );
    }

    const el3n2d = document.getElementById('tour-3n2d-content');
    if (el3n2d) {
      el3n2d.innerHTML = renderScheduleHtml(
        'Lịch Trình Tour Khám Phá 3N2Đ TP.HCM – Tà Đùng',
        'Doanh nghiệp: Công ty TNHH Du lịch & Lữ hành TAKBEARTRAVEL',
        parsed3n2d
      );
    }

    const elPricing = document.getElementById('pricing-content');
    if (elPricing) {
      elPricing.innerHTML = renderPricingHtml(parsedPricing);
    }

    const elSummary = document.getElementById('booking-pricing-summary');
    if (elSummary) {
      elSummary.innerHTML = renderBookingSummary(parsed3n2d.groupTiers, parsedPricing);
    }

    if (selectEl) {
      const gbMetric = parsedPricing.metrics.find((m) => /Giá bán/i.test(m.label));
      const gbNum = parseVndNumber(gbMetric?.value || '3878914');
      const priceLabel = gbMetric?.value ? ` (${gbMetric.value}/khách)` : '';
      selectEl.innerHTML = `
        <option value="Tour Khám Phá 3N2Đ TP.HCM – Tà Đùng" data-price="${gbNum}">Tour Khám Phá 3N2Đ TP.HCM – Tà Đùng${priceLabel}</option>
        ${parsed3n2d.groupTiers
          .map((t) => {
            const pNum = parseVndNumber(t.sellingPrice || t.costPerPax);
            return `<option value="Tour 3N2Đ — ${t.label}" data-price="${pNum}">Tour 3N2Đ — ${t.label} (${t.sellingPrice || t.costPerPax}/khách)</option>`;
          })
          .join('')}
        <option value="Tour 2N1Đ TP.HCM – Tà Đùng" data-price="2450000">Tour 2N1Đ TP.HCM – Tà Đùng (2.450.000 đ/khách)</option>
      `;
      updateBookingPricePreview();
    }
  } catch (err) {
    console.error(err);
    const errMsg = `<div class="bg-surface-container border border-error rounded-2xl p-gutter-xl text-error">Không thể tải dữ liệu trực tiếp từ Google Sheet: ${err.message}</div>`;
    ['tour-2n1d-content', 'tour-3n2d-content', 'pricing-content', 'booking-pricing-summary'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = errMsg;
    });
  }
});
