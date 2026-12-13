function switchTourTab(tabKey) {
  const keys = ['2n1d', '3n2d'];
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
      if (item.transport) priceBadges.push(`<span class="px-2 py-0.5 rounded bg-forest-tint text-primary border border-outline-variant text-label-sm">${escapeHtml(item.transport)}</span>`);

      const noteHtml = formatNoteHtml(item.note);

      html += `
        <li class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-gutter-xs">
          <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span class="font-mono text-label-md text-secondary tabular-nums">${escapeHtml(item.time || item.day)}</span>
            <div class="flex flex-wrap gap-1.5">${priceBadges.join('')}</div>
          </div>
          ${item.location ? `<p class="font-label text-title-md text-primary">${escapeHtml(item.location)}</p>` : ''}
          ${item.activity ? `<p class="text-body-md text-on-surface-variant whitespace-pre-line">${escapeHtml(item.activity)}</p>` : ''}
          ${noteHtml ? `<p class="text-body-sm text-on-surface-variant pt-1 border-t border-outline-variant/60">${noteHtml}</p>` : ''}
        </li>
      `;
    }

    html += `</ol></div>`;
  }

  html += `</div>`;

  if (parsed.groupTiers.length > 0) {
    html += `
      <div class="bg-surface-container border border-outline-variant rounded-2xl p-gutter-xl flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h3 class="font-headline text-headline-md text-primary">Bảng Giá Combo Theo Quy Mô Đoàn</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          ${parsed.groupTiers.map((tier) => `
            <article class="bg-surface border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
              <div>
                <span class="font-label text-label-sm text-secondary uppercase">${escapeHtml(tier.label)} (${escapeHtml(tier.pax)} khách)</span>
                <p class="font-mono text-headline-md text-primary mt-1">${escapeHtml(tier.sellingPrice || tier.costPerPax)}</p>
                <span class="inline-block mt-1 px-2 py-0.5 rounded bg-forest-tint text-secondary font-label text-label-sm">Đã bao gồm VAT</span>
                <p class="text-body-sm text-on-surface-variant mt-2">
                  <strong>Dịch vụ bao gồm:</strong> Xe 16 chỗ khứ hồi, lưu trú Homestay (2N), các bữa ăn đặc sản, du thuyền &amp; SUP, vé tham quan, HDV và bảo hiểm du lịch.
                </p>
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

function roundPsychPrice(val) {
  const num = typeof val === 'number' ? val : parseVndNumber(val);
  if (!num || num <= 0) return 0;
  return Math.ceil((num - 9000) / 10000) * 10000 + 9000;
}

function computeTour2n1dCombos(parsed2n1d) {
  const standardPrice = roundPsychPrice(2411000); // 2.419.000 đ

  // Nếu sheet 2N1Đ có bảng Quy mô đoàn riêng thì ưu tiên dùng và làm tròn tâm lý
  const tiers = parsed2n1d.groupTiers.length > 0
    ? parsed2n1d.groupTiers.map((t) => {
        const pNum = roundPsychPrice(t.sellingPrice || t.costPerPax);
        return {
          label: t.label,
          pax: t.pax,
          priceNum: pNum,
          sellingPrice: formatVnd(pNum),
          note: t.note,
        };
      })
    : [
        { label: 'Combo Nhóm nhỏ', pax: '8', raw: 3075188, note: 'Nhóm nhỏ riêng tư, xe 16 chỗ đưa đón tận nơi' },
        { label: 'Combo Nhóm bạn', pax: '10', raw: 2714250, note: 'Nhóm bạn thân tối thiểu khởi hành đoàn riêng' },
        { label: 'Combo Hòa vốn', pax: '12', raw: 2497183, note: 'Mức giá cân bằng tối ưu cho đoàn 12 khách' },
        { label: 'Combo Tiêu chuẩn', pax: '14', raw: 2345593, note: 'Quy mô tiêu chuẩn được lựa chọn nhiều nhất' },
        { label: 'Combo Tối ưu', pax: '16', raw: 2255619, note: 'Tối ưu chi phí trải nghiệm trọn gói Tà Đùng' },
        { label: 'Combo Đoàn đông', pax: '20', raw: 2125200, note: 'Giá tiết kiệm nhất cho đoàn thể, công ty, lớp học' },
      ].map((t) => {
        const pNum = roundPsychPrice(t.raw);
        return {
          label: t.label,
          pax: t.pax,
          priceNum: pNum,
          sellingPrice: formatVnd(pNum),
          note: t.note,
        };
      });

  return { standardPax: 14, standardPrice, tiers };
}

function renderBookingSummary(tiers3n2d, pricing, combo2n1d) {
  const { escapeHtml } = window.SheetAPI;
  const gbMetric = pricing.metrics.find((m) => /Giá bán/i.test(m.label));
  const cards = [];

  // 1. Sản phẩm chủ lực: Tour 2N1Đ + các gói combo theo đoàn
  cards.push(`
    <div class="bg-surface border-2 border-accent rounded-xl p-gutter-lg flex flex-col gap-2">
      <div class="flex items-center justify-between gap-gutter-md">
        <div>
          <span class="inline-block px-2 py-0.5 rounded bg-accent text-on-accent font-label text-label-sm uppercase mb-1">Sản phẩm chủ lực • Giá chuẩn 1 khách</span>
          <h3 class="font-headline text-title-lg text-primary">Tour 2N1Đ TP.HCM – Tà Đùng</h3>
        </div>
        <div class="text-right shrink-0">
          <span class="font-mono text-headline-md text-primary tabular-nums">${escapeHtml(formatVnd(combo2n1d.standardPrice))}</span>
          <p class="text-label-sm text-secondary font-label">Đã bao gồm VAT</p>
        </div>
      </div>
      <p class="text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant">
        <strong>Bao gồm:</strong> Xe 16 chỗ khứ hồi TP.HCM – Tà Đùng, 1 đêm Homestay (2 khách/phòng), 3 bữa chính + 1 bữa sáng, thuyền tham quan &amp; chèo SUP hồ Tà Đùng, lửa trại, HDV tại điểm &amp; bảo hiểm du lịch.
      </p>
    </div>
  `);

  for (const tier of combo2n1d.tiers) {
    cards.push(`
      <div class="bg-surface border border-secondary/40 rounded-xl p-gutter-md flex flex-col gap-2">
        <div class="flex items-center justify-between gap-gutter-md">
          <div>
            <p class="font-label text-title-md text-primary">2N1Đ — ${escapeHtml(tier.label)} (${escapeHtml(tier.pax)} khách)</p>
            <p class="text-body-sm text-on-surface-variant">${escapeHtml(tier.note)}</p>
          </div>
          <div class="text-right shrink-0">
            <span class="font-mono text-title-lg text-secondary tabular-nums">${escapeHtml(tier.sellingPrice)}</span>
            <p class="text-label-sm text-secondary font-label">Đã gồm VAT</p>
          </div>
        </div>
        <p class="text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant/70">
          <strong>Bao gồm:</strong> Xe 16 chỗ khứ hồi, lưu trú 1 đêm Homestay, ăn uống theo lịch trình, thuyền &amp; SUP, lửa trại, HDV &amp; bảo hiểm.
        </p>
      </div>
    `);
  }

  // 2. Sản phẩm phụ: Tour 3N2Đ mở rộng
  cards.push(`
    <div class="pt-gutter-sm border-t border-outline-variant">
      <span class="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Sản phẩm phụ / Lựa chọn mở rộng</span>
    </div>
  `);

  if (gbMetric) {
    const gb3n2d = roundPsychPrice(gbMetric.value);
    cards.push(`
      <div class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-2">
        <div class="flex items-center justify-between gap-gutter-md">
          <div>
            <p class="font-label text-title-md text-primary">Tour Khám Phá Tà Đùng 3N2Đ (Chuẩn 14 khách)</p>
            <p class="text-body-sm text-on-surface-variant">Hành trình mở rộng khám phá sâu Tà Đùng &amp; Thác Liêng Nung</p>
          </div>
          <div class="text-right shrink-0">
            <span class="font-mono text-title-lg text-primary tabular-nums">${escapeHtml(formatVnd(gb3n2d))}</span>
            <p class="text-label-sm text-secondary font-label">Đã gồm VAT</p>
          </div>
        </div>
        <p class="text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant/70">
          <strong>Bao gồm:</strong> Xe 16 chỗ khứ hồi, 2 đêm Homestay, các bữa ăn đặc sản, du thuyền &amp; SUP, văn hóa cồng chiêng, vé tham quan, HDV suốt tuyến &amp; bảo hiểm.
        </p>
      </div>
    `);
  }

  for (const tier of tiers3n2d) {
    const p3n2d = roundPsychPrice(tier.sellingPrice || tier.costPerPax);
    cards.push(`
      <div class="bg-surface border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-2">
        <div class="flex items-center justify-between gap-gutter-md">
          <div>
            <p class="font-label text-title-md text-primary">3N2Đ — ${escapeHtml(tier.label)} (${escapeHtml(tier.pax)} khách)</p>
            <p class="text-body-sm text-on-surface-variant">${escapeHtml(tier.note)}</p>
          </div>
          <div class="text-right shrink-0">
            <span class="font-mono text-title-lg text-secondary tabular-nums">${escapeHtml(formatVnd(p3n2d))}</span>
            <p class="text-label-sm text-secondary font-label">Đã gồm VAT</p>
          </div>
        </div>
        <p class="text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant/70">
          <strong>Bao gồm:</strong> Xe 16 chỗ khứ hồi, lưu trú Homestay (2N), ăn uống theo chương trình, thuyền/SUP, vé tham quan, HDV &amp; bảo hiểm.
        </p>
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

  const dateInput = document.querySelector('#booking-form input[name="departureDate"]');
  if (dateInput) {
    dateInput.min = localDate(1);
    dateInput.max = localDate(365);
  }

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
        phone: normalizePhone(formData.get('phone') || ''),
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
            ? `Đã lưu đơn ${customerCode} thành công ! Tổng tiền: ${formatVnd(totalAmount)}.`
            : 'Chưa gửi được đơn đặt tour trực tuyến. Vui lòng liên hệ TAKBEARTRAVEL để được giữ chỗ.';
        }
        if (res.syncedToSheet) bookingForm.reset();
        updateBookingPricePreview();
      } catch (err) {
        console.error(err);
        bookingSuccess.classList.remove('hidden');
        if (bookingSuccessText) {
          bookingSuccessText.textContent = 'Chưa gửi được đơn đặt tour. Vui lòng thử lại hoặc liên hệ TAKBEARTRAVEL.';
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const lookupForm = document.getElementById('order-lookup-form');
  const lookupPhone = document.getElementById('order-lookup-phone');
  const lookupCode = document.getElementById('order-lookup-code');
  const lookupResult = document.getElementById('order-lookup-result');
  if (lookupForm && lookupPhone && lookupCode && lookupResult) {
    lookupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const phone = normalizePhone(lookupPhone.value);
      const code = lookupCode.value.trim();
      if (!phone || !code) return;

      lookupResult.textContent = 'Đang tra cứu đơn hàng...';
      try {
        const { lookupOrder, escapeHtml } = window.SheetAPI;
        const matches = await lookupOrder(phone, code);

        if (matches.length === 0) {
          lookupResult.textContent = 'Không tìm thấy đơn hàng khớp với SĐT và Mã khách hàng này.';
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
        console.error(err);
        lookupResult.textContent = 'Không thể tra cứu đơn hàng. Vui lòng thử lại sau.';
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

    const combo2n1d = computeTour2n1dCombos(parsed2n1d);

    const el2n1d = document.getElementById('tour-2n1d-content');
    if (el2n1d) {
      el2n1d.innerHTML = renderScheduleHtml(
        'Lịch Trình Tour 2N1Đ TP.HCM – Tà Đùng (Sản Phẩm Chủ Lực)',
        'Doanh nghiệp: Công ty TNHH Du lịch & Lữ hành TAKBEARTRAVEL',
        { ...parsed2n1d, groupTiers: combo2n1d.tiers }
      );
    }

    const el3n2d = document.getElementById('tour-3n2d-content');
    if (el3n2d) {
      el3n2d.innerHTML = renderScheduleHtml(
        'Lịch Trình Tour Khám Phá 3N2Đ TP.HCM – Tà Đùng (Sản Phẩm Mở Rộng)',
        'Doanh nghiệp: Công ty TNHH Du lịch & Lữ hành TAKBEARTRAVEL',
        parsed3n2d
      );
    }

    const elSummary = document.getElementById('booking-pricing-summary');
    if (elSummary) {
      elSummary.innerHTML = renderBookingSummary(parsed3n2d.groupTiers, parsedPricing, combo2n1d);
    }

    if (selectEl) {
      const gbMetric = parsedPricing.metrics.find((m) => /Giá bán/i.test(m.label));
      const gbNum = roundPsychPrice(gbMetric?.value || '3878914');
      const priceLabel = ` (${formatVnd(gbNum)}/khách • Đã gồm VAT)`;
      const formatted2n1d = formatVnd(combo2n1d.standardPrice);
      selectEl.innerHTML = `
        <option value="Tour 2N1Đ TP.HCM – Tà Đùng (Giá chuẩn 1 khách)" data-price="${combo2n1d.standardPrice}">[Chủ lực] Tour 2N1Đ TP.HCM – Tà Đùng (${formatted2n1d}/khách • Đã gồm VAT)</option>
        ${combo2n1d.tiers
          .map((t) => `<option value="Tour 2N1Đ — ${t.label} (${t.pax} khách)" data-price="${t.priceNum}">[Chủ lực] Tour 2N1Đ — ${t.label} ${t.pax} khách (${t.sellingPrice}/khách • Đã gồm VAT)</option>`)
          .join('')}
        <option value="Tour Khám Phá 3N2Đ TP.HCM – Tà Đùng" data-price="${gbNum}">[Mở rộng] Tour 3N2Đ TP.HCM – Tà Đùng${priceLabel}</option>
        ${parsed3n2d.groupTiers
          .map((t) => {
            const pNum = roundPsychPrice(t.sellingPrice || t.costPerPax);
            return `<option value="Tour 3N2Đ — ${t.label}" data-price="${pNum}">[Mở rộng] Tour 3N2Đ — ${t.label} (${formatVnd(pNum)}/khách • Đã gồm VAT)</option>`;
          })
          .join('')}
      `;
      updateBookingPricePreview();
    }
  } catch (err) {
    console.error(err);
    const errMsg = `<div class="bg-surface-container border border-error rounded-2xl p-gutter-xl text-error">Không thể tải dữ liệu. Vui lòng tải lại trang sau ít phút.</div>`;
    ['tour-2n1d-content', 'tour-3n2d-content', 'booking-pricing-summary'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = errMsg;
    });
  }
});
