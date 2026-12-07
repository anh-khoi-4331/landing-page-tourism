/**
 * Google Apps Script — Chỉ đọc/ghi duy nhất sheet "Đơn hàng Website"
 * KHÔNG truy cập, đọc hay ghi vào sheet "Tổng quan" (trang Admin).
 *
 * Cách triển khai:
 * 1. Mở Google Sheet: https://docs.google.com/spreadsheets/d/1WqpYImFa3Ay_nZL_q6m4UnwwdKYmKH_rjgZ2xuhMoew/edit
 * 2. Vào Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Dán toàn bộ code này vào Code.gs và Lưu.
 * 4. Chọn Triển khai (Deploy) -> Triển khai mới (New deployment) -> Loại: Ứng dụng web (Web app):
 *    - Thực thi dưới dạng (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *    (Sửa code sau này: Triển khai -> Quản lý các bản triển khai -> Sửa -> Phiên bản mới, để giữ nguyên URL.)
 * 5. Sao chép URL Web App và dán vào hằng số ORDER_WEBAPP_URL trong file src/sheets-api.js.
 */

const ORDER_SHEET_NAME = 'Đơn hàng Website';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(ORDER_SHEET_NAME);

    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Không tìm thấy tab "Đơn hàng Website".' });
    }

    if (data.action === 'lookup') {
      return jsonResponse({ ok: true, orders: findOrders(sheet, data.phone, data.customerCode) });
    }

    // Cột B -> O (14 cột), để trống cột A nếu sheet bắt đầu từ cột B
    const rowValues = [
      '', // A
      asText(data.customerCode || ''), // B: Mã khách hàng
      asText(data.customerName || ''), // C: Tên khách hàng
      asText(data.phone || ''), // D: Số điện thoại
      asText(data.email || ''), // E: Email
      asText(data.address || ''), // F: Địa chỉ giao hàng / Điểm đón
      asText(data.orderDate || new Date().toLocaleDateString('vi-VN')), // G: Ngày đặt
      asText(data.product || ''), // H: Loại tủ / Sản phẩm (Gói tour)
      Number(data.quantity || 1), // I: Số lượng
      Number(data.unitPrice || 0), // J: Đơn giá
      Number(data.totalAmount || 0), // K: Thành tiền
      asText(data.paymentMethod || ''), // L: Phương thức thanh toán
      asText(data.paymentStatus || 'Chờ thanh toán'), // M: Tình trạng thanh toán
      'Chờ xác nhận', // N: Trạng thái đơn hàng
      asText(data.note || ''), // O: Ghi chú
    ];

    sheet.appendRow(rowValues);
    return jsonResponse({ ok: true, customerCode: data.customerCode || '' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

// Chỉ trả đơn khớp CẢ số điện thoại lẫn mã khách hàng, không trả email/địa chỉ/ghi chú.
// shortcut: không giới hạn số lần thử, thêm giới hạn (CacheService) nếu bị dò mã.
function findOrders(sheet, phone, customerCode) {
  // bỏ ký tự thừa và số 0 đầu (đơn cũ nhập dạng số bị mất số 0)
  const digits = (v) => String(v || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
  const code = (v) => String(v || '').trim().toUpperCase();
  const wantPhone = digits(phone);
  const wantCode = code(customerCode);
  if (!wantPhone || !wantCode) return [];

  return sheet.getDataRange().getDisplayValues()
    .filter((r) => code(r[1]) === wantCode && digits(r[3]) === wantPhone)
    .map((r) => ({
      customerCode: r[1],
      customerName: r[2],
      product: r[7],
      quantity: r[8],
      totalAmount: r[10],
      paymentMethod: r[11],
      paymentStatus: r[12],
      orderStatus: r[13],
    }));
}

// Dữ liệu đến từ người lạ: dấu ' buộc Sheet lưu dạng chữ, không chạy công thức và không mất số 0 đầu SĐT.
function asText(value) {
  return value ? "'" + value : '';
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
