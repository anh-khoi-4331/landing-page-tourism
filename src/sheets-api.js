(function () {
  const SHEET_ID = '1PErbDs06Ix8IfUicKBRkcIVUFVK7AAjKcULbKUR8xyg';
  const GIDS = {
    tour2n1d: '0',
    tour3n2d: '2019965289',
    pricing: '2105052098',
    landmarks: '1952896370',
    destinations: '1070030473',
    notes: '1889701937',
  };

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

  function fetchViaJsonp(gid) {
    return new Promise((resolve, reject) => {
      const cbName = `__gvizCb_${gid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const script = document.createElement('script');
      const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json;responseHandler:${cbName}&gid=${encodeURIComponent(gid)}`;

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

  async function fetchTab(gid) {
    if (cache.has(gid)) {
      return cache.get(gid);
    }

    const promise = (async () => {
      const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${encodeURIComponent(gid)}`;
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        return parseGvizText(text);
      } catch (_fetchErr) {
        return fetchViaJsonp(gid);
      }
    })();

    cache.set(gid, promise);
    try {
      return await promise;
    } catch (err) {
      cache.delete(gid);
      throw err;
    }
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

  window.SheetAPI = {
    SHEET_ID,
    GIDS,
    fetchTab,
    extractRows,
    escapeHtml,
    formatNoteHtml,
  };
})();
