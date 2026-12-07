// Quy tắc cho mọi form, tra theo thuộc tính name. Quy tắc đặt đơn được kiểm lại trong google-apps-script-orders.gs.
function normalizePhone(value) {
  return String(value).replace(/[\s.-]/g, '').replace(/^[+]84/, '0');
}

function localDate(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const FIELD_RULES = {
  fullName: (v) => (/^[\p{L}\p{M}][\p{L}\p{M}\s'.-]+$/u.test(v) ? '' : 'Họ tên cần ít nhất 2 ký tự, không chứa số hoặc ký hiệu lạ.'),
  phone: (v) => (/^0([35789]\d{8}|2\d{9})$/.test(normalizePhone(v)) ? '' : 'Số điện thoại không hợp lệ. Ví dụ: 0908 123 456.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Email không hợp lệ. Ví dụ: ten@gmail.com.'),
  address: (v) => (v.length >= 5 ? '' : 'Địa chỉ / điểm đón cần ít nhất 5 ký tự.'),
  departureDate: (v) => (v >= localDate(1) && v <= localDate(365) ? '' : 'Ngày khởi hành phải từ ngày mai đến tối đa 1 năm tới.'),
  guests: (v) => (/^\d+$/.test(v) && v >= 1 && v <= 30 ? '' : 'Số khách là số nguyên từ 1 đến 30.'),
  customerCode: (v) => (/^TB-\d{6}$/i.test(v) ? '' : 'Mã khách hàng có dạng TB-123456.'),
  message: (v) => (v.length >= 10 ? '' : 'Nội dung góp ý cần ít nhất 10 ký tự.'),
};

function fieldError(name, value, required) {
  const v = String(value).trim();
  if (!v) return required ? 'Vui lòng điền thông tin này.' : '';
  return FIELD_RULES[name]?.(v) || '';
}

// Chạy trước khi trình duyệt kiểm tra form (phím Enter cũng phát sinh click trên nút gửi).
document.addEventListener('click', (event) => {
  const button = event.target.closest('button, input[type="submit"]');
  if (button?.type !== 'submit' || !button.form) return;
  for (const el of button.form.elements) {
    if (el.name) el.setCustomValidity(fieldError(el.name, el.value, el.required));
  }
});

// Đang sửa thì bỏ thông báo cũ.
document.addEventListener('input', (event) => event.target.setCustomValidity?.(''));
