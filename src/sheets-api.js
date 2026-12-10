(function () {
  // Sheet 1: Nội dung website (CHỈ ĐỌC / READ-ONLY)
  const SHEET_ID = '1PErbDs06Ix8IfUicKBRkcIVUFVK7AAjKcULbKUR8xyg';
  const GIDS = {
    tour2n1d: '0',
    tour3n2d: '2019965289',
    pricing: '2105052098',
    landmarks: '1952896370',
    destinations: '1070030473',
    notes: '1889701937',
    images: '1611129515',
  };

  // Đơn hàng: sheet riêng (để Hạn chế), web KHÔNG đọc trực tiếp mà chỉ gọi qua Apps Script.
  // Dán URL Web App từ Google Apps Script (file src/google-apps-script-orders.gs) để bật ghi và tra cứu đơn ở tab "Đơn hàng Website"
  const ORDER_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbw1a3fY9ZWtNzkvYNme01mRhG7EuNCs2yK_v6_bVL3i3-GdM4AbBZJ6gL23kSvHdDSdnA/exec';

  const cache = new Map();

  function parseGvizText(raw) {
    const match = raw.match(/setResponse\(([\s\S]*)\);?\s*$/);
    if (!match) {
      throw new Error('Không thể phân tích dữ liệu từ Google Sheet.');
    }
    const payload = JSON.parse(match[1]);
    if (payload.status === 'error') {
      throw new Error(payload.errors?.[0]?.detailed_message || 'Lỗi truy vấn Google Sheet.');
    }
    return payload.table;
  }

  function fetchViaJsonp(sheetId, gid) {
    return new Promise((resolve, reject) => {
      const cbName = `__gvizCb_${gid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const script = document.createElement('script');
      const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json;responseHandler:${cbName}&gid=${encodeURIComponent(gid)}`;

      const cleanup = () => {
        delete window[cbName];
        script.remove();
      };

      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('Hết thời gian chờ kết nối Google Sheet.'));
      }, 15000);

      window[cbName] = (payload) => {
        clearTimeout(timer);
        cleanup();
        if (payload?.status === 'error') {
          reject(new Error(payload.errors?.[0]?.detailed_message || 'Lỗi truy vấn Google Sheet.'));
        } else {
          resolve(payload.table);
        }
      };

      script.src = url;
      script.onerror = () => {
        clearTimeout(timer);
        cleanup();
        reject(new Error('Không thể tải dữ liệu từ Google Sheet.'));
      };
      document.head.appendChild(script);
    });
  }

  async function fetchSheetGid(sheetId, gid) {
    const cacheKey = `${sheetId}:${gid}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }

    const promise = (async () => {
      const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&gid=${encodeURIComponent(gid)}`;
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        return parseGvizText(text);
      } catch (_fetchErr) {
        return fetchViaJsonp(sheetId, gid);
      }
    })();

    cache.set(cacheKey, promise);
    try {
      return await promise;
    } catch (err) {
      cache.delete(cacheKey);
      throw err;
    }
  }

  function fetchTab(gid) {
    return fetchSheetGid(SHEET_ID, gid);
  }

  async function callOrderApp(payload) {
    const response = await fetch(ORDER_WEBAPP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Yêu cầu đơn hàng thất bại (HTTP ${response.status}).`);
    }

    const result = await response.json();
    if (!result.ok) {
      throw new Error(result.error || 'Lỗi xử lý đơn hàng.');
    }
    return result;
  }

  async function lookupOrder(phone, customerCode) {
    if (!ORDER_WEBAPP_URL) throw new Error('MISSING_WEBAPP_URL');
    const result = await callOrderApp({ action: 'lookup', phone, customerCode });
    // bản script cũ không có lookup sẽ không trả orders -> báo lỗi thay vì "không tìm thấy"
    if (!result.orders) throw new Error('Apps Script chưa cập nhật bản có tra cứu.');
    return result.orders;
  }

  async function submitOrder(orderPayload) {
    if (!ORDER_WEBAPP_URL) {
      return {
        syncedToSheet: false,
        reason: 'MISSING_WEBAPP_URL',
      };
    }

    const result = await callOrderApp(orderPayload);
    return { syncedToSheet: true, result };
  }

  function getCellValue(cell) {
    if (!cell) return '';
    const val = cell.f !== undefined && cell.f !== null ? cell.f : cell.v;
    if (val === undefined || val === null) return '';
    // vài ô trên sheet gõ sẵn "&amp;"; đổi về "&" để không hiện nguyên văn (lúc render vẫn escape lại)
    return String(val).replace(/&amp;/g, '&').trim();
  }

  function extractRows(table) {
    return (table?.rows || []).map((row) => (row.c || []).map(getCellValue));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNoteHtml(str) {
    const cleaned = String(str || '')
      .replace(/\[link removed\]/gi, '')
      .replace(/^GGiá/i, 'Giá')
      .trim();
    if (!cleaned) return '';

    const escaped = escapeHtml(cleaned);
    const linked = escaped.replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" class="underline text-secondary hover:text-primary break-all">Xem tham khảo</a>'
    );
    return linked.replace(/\n/g, '<br>');
  }

  const IMAGE_ALIASES = {
    'dest_02.jpg': 'dest_glass_bridge.jpg',
    'dest_11.jpg': 'dest_lieng_nung.jpg',
  };

  function extractDriveId(link) {
    return String(link || '').match(/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?(?:.*&)?id=)([\w-]+)/)?.[1] || '';
  }

  // Link chia sẻ Drive là trang xem file, không dùng làm src được -> đổi sang danh sách URL ảnh dự phòng.
  function getImageCandidates(link) {
    const id = extractDriveId(link);
    if (id) {
      return [
        `https://lh3.googleusercontent.com/d/${id}=w1600`,
        `https://drive.google.com/thumbnail?id=${id}&sz=w1600`,
        `https://drive.google.com/uc?export=view&id=${id}`,
      ];
    }
    return /^https?:\/\//i.test(link) ? [link] : [];
  }

  function toImageUrl(link) {
    return getImageCandidates(link)[0] || '';
  }

  function createPlaceholderDataUri(label) {
    const safeLabel = String(label || 'TAKBEARTRAVEL')
      .replace(/[<>&"']/g, '')
      .slice(0, 48);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1B4332"/><stop offset="100%" stop-color="#2D6A4F"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="400" cy="205" r="46" fill="#274E3D" stroke="#E9C46A" stroke-width="3"/><path d="M372 222l18-24 14 16 12-12 16 20H372z" fill="#E9C46A"/><text x="400" y="290" font-family="sans-serif" font-size="22" font-weight="600" fill="#FAF8F2" text-anchor="middle">${safeLabel}</text><text x="400" y="322" font-family="sans-serif" font-size="14" fill="#E9C46A" text-anchor="middle">Chưa có ảnh hoặc đang ngoại tuyến</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function applyImageWithFallback(img, candidates, fallbackLabel) {
    img.referrerPolicy = 'no-referrer';
    if (!candidates.length) {
      if (!img.getAttribute('src')) {
        img.src = createPlaceholderDataUri(fallbackLabel);
      }
      return;
    }

    let idx = 0;
    const tryNext = () => {
      if (idx < candidates.length) {
        img.src = candidates[idx++];
      } else {
        img.onerror = null;
        img.src = createPlaceholderDataUri(fallbackLabel);
      }
    };
    img.onerror = tryNext;
    tryNext();
  }

  // Gán src cho <img data-img="tên_file"> theo tab "THƯ MỤC ẢNH" (cột B: tên file, cột E: link).
  async function applyImages(root = document) {
    try {
      const rows = extractRows(await fetchTab(GIDS.images));
      const links = new Map(rows.map((r) => [String(r[1] || '').trim(), r[4]]));
      root.querySelectorAll('img[data-img]').forEach((img) => {
        const key = img.dataset.img;
        const rawLink = links.get(key) || links.get(IMAGE_ALIASES[key]) || '';
        const candidates = getImageCandidates(rawLink);
        applyImageWithFallback(img, candidates, img.alt || key);
      });
    } catch (err) {
      console.error('Không tải được danh sách ảnh:', err);
      root.querySelectorAll('img[data-img]').forEach((img) => {
        if (!img.getAttribute('src')) {
          img.src = createPlaceholderDataUri(img.alt || img.dataset.img);
        }
      });
    }
  }

  function clearCache() {
    cache.clear();
  }

  document.addEventListener('DOMContentLoaded', () => applyImages());

  window.SheetAPI = {
    applyImages,
    SHEET_ID,
    GIDS,
    ORDER_WEBAPP_URL,
    fetchTab,
    clearCache,
    lookupOrder,
    submitOrder,
    extractRows,
    escapeHtml,
    formatNoteHtml,
    extractDriveId,
    getImageCandidates,
    toImageUrl,
    applyImageWithFallback,
  };
})();
