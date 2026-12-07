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

    // Cột B -> O (14 cột), để trống cột A nếu sheet bắt đầu từ cột B
    const rowValues = [
      '', // A
      data.customerCode || '', // B: Mã khách hàng
      data.customerName || '', // C: Tên khách hàng
      data.phone || '', // D: Số điện thoại
      data.email || '', // E: Email
      data.address || '', // F: Địa chỉ giao hàng / Điểm đón
      data.orderDate || new Date().toLocaleDateString('vi-VN'), // G: Ngày đặt
      data.product || '', // H: Loại tủ / Sản phẩm (Gói tour)
      Number(data.quantity || 1), // I: Số lượng
      Number(data.unitPrice || 0), // J: Đơn giá
      Number(data.totalAmount || 0), // K: Thành tiền
      data.paymentMethod || '', // L: Phương thức thanh toán
      data.paymentStatus || 'Chờ thanh toán', // M: Tình trạng thanh toán
      data.orderStatus || 'Chờ xác nhận', // N: Trạng thái đơn hàng
      data.note || '', // O: Ghi chú
    ];

    sheet.appendRow(rowValues);
    return jsonResponse({ ok: true, customerCode: data.customerCode || '' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
