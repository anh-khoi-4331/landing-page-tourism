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

  // Sheet 2: Đơn hàng Website (CHỈ đọc/ghi tab "Đơn hàng Website" gid=0; KHÔNG truy cập tab Admin "Tổng quan")
  const ORDER_SHEET_ID = '1WqpYImFa3Ay_nZL_q6m4UnwwdKYmKH_rjgZ2xuhMoew';
  const ORDER_WEBSITE_GID = '0';

  // Dán URL Web App từ Google Apps Script (file src/google-apps-script-orders.gs) để bật ghi trực tiếp vào tab "Đơn hàng Website"
  const ORDER_WEBAPP_URL = '';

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

  async function fetchSheetGid(sheetId, gid, { forceRefresh = false } = {}) {
    const cacheKey = `${sheetId}:${gid}`;
    if (!forceRefresh && cache.has(cacheKey)) {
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

  async function fetchOrders(forceRefresh = false) {
    const table = await fetchSheetGid(ORDER_SHEET_ID, ORDER_WEBSITE_GID, { forceRefresh });
    const rows = extractRows(table);
    return rows
      .filter((r) => {
        const colB = (r[1] || '').trim();
        const colC = (r[2] || '').trim();
        if (!colB && !colC) return false;
        if (/^Mã khách hàng$/i.test(colB)) return false;
        return true;
      })
      .map((r) => ({
        customerCode: r[1] || '',
        customerName: r[2] || '',
        phone: r[3] || '',
        email: r[4] || '',
        address: r[5] || '',
        orderDate: r[6] || '',
        product: r[7] || '',
        quantity: r[8] || '',
        unitPrice: r[9] || '',
        totalAmount: r[10] || '',
        paymentMethod: r[11] || '',
        paymentStatus: r[12] || '',
        orderStatus: r[13] || '',
        note: r[14] || '',
      }));
  }

  async function submitOrder(orderPayload) {
    if (!ORDER_WEBAPP_URL) {
      return {
        syncedToSheet: false,
        reason: 'MISSING_WEBAPP_URL',
      };
    }

    const response = await fetch(ORDER_WEBAPP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(orderPayload),
    });

    if (!response.ok) {
      throw new Error(`Không thể ghi đơn hàng (HTTP ${response.status}).`);
    }

    const result = await response.json();
    if (!result.ok) {
      throw new Error(result.error || 'Lỗi ghi dữ liệu vào tab Đơn hàng Website.');
    }
    return { syncedToSheet: true, result };
  }

  function getCellValue(cell) {
    if (!cell) return '';
    const val = cell.f !== undefined && cell.f !== null ? cell.f : cell.v;
    if (val === undefined || val === null) return '';
    return String(val).trim();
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

  // Link chia sẻ Drive là trang xem file, không dùng làm src được -> đổi sang URL ảnh.
  function toImageUrl(link) {
    const id = String(link || '').match(/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?(?:.*&)?id=)([\w-]+)/)?.[1];
    if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1600`;
    return /^https:\/\//.test(link) ? link : '';
  }

  // Gán src cho <img data-img="tên_file"> theo tab "THƯ MỤC ẢNH" (cột B: tên file, cột E: link).
  async function applyImages(root = document) {
    try {
      const rows = extractRows(await fetchTab(GIDS.images));
      const urls = new Map(rows.map((r) => [r[1], toImageUrl(r[4])]));
      root.querySelectorAll('img[data-img]').forEach((img) => {
        const url = urls.get(img.dataset.img);
        if (url) img.src = url;
      });
    } catch (err) {
      console.error('Không tải được danh sách ảnh:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', () => applyImages());

  window.SheetAPI = {
    applyImages,
    SHEET_ID,
    GIDS,
    ORDER_SHEET_ID,
    ORDER_WEBSITE_GID,
    ORDER_WEBAPP_URL,
    fetchTab,
    fetchOrders,
    submitOrder,
    extractRows,
    escapeHtml,
    formatNoteHtml,
  };
})();
