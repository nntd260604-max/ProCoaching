/**
 * ============================================================================
 * MÃ GOOGLE APPS SCRIPT TỰ ĐỘNG NHẬN KHÁCH ĐĂNG KÝ VÀO GOOGLE SHEETS (MIỄN PHÍ)
 * ============================================================================
 * Hướng dẫn cài đặt trong 2 phút:
 * 1. Tạo 1 file Google Sheets mới trên Google Drive của bạn.
 * 2. Trên thanh menu, chọn: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa mã mặc định, dán toàn bộ nội dung file này vào và bấm Lưu (Save).
 * 4. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment).
 * 5. Chọn loại: "Ứng dụng web" (Web app):
 *    - Thực thi dưới dạng (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Copy đường dẫn Web App URL dán vào biến GOOGLE_SHEET_WEBHOOK_URL trong .env.local
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Tự động tạo dòng tiêu đề nếu trang tính đang trống
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Thời gian đăng ký',
        'Tệp khách hàng',
        'Họ và tên',
        'Số điện thoại Zalo',
        'Mở nhanh Zalo',
        'Hình thức 1:1',
        'Khung giờ mong muốn',
        'Mã gói quan tâm',
        'Chỉ số TDEE / Điểm Tư Thế',
        'Ghi chú mục tiêu',
        'Trang nguồn',
        'UTM Source',
        'UTM Campaign',
        'Trạng thái chăm sóc'
      ]);
      sheet.getRange(1, 1, 1, 14).setFontWeight('bold');
    }

    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.timestamp || new Date().toLocaleString('vi-VN'),
      data.segment === 'office' ? 'Dân văn phòng' : data.segment === 'student' ? 'Sinh viên' : 'Khác',
      data.fullName || '',
      "'" + (data.phone || ''), // Giữ số 0 ở đầu SĐT trong Google Sheets
      data.zaloLink || '',
      data.coachingMode || '',
      data.preferredTime || '',
      data.selectedPackageId || '',
      data.diagnosticSummary || '',
      data.goalNote || '',
      data.sourcePage || '',
      data.utmSource || '',
      data.utmCampaign || '',
      'Mới đăng ký (Chưa nhắn)'
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
