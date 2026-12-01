/**
 * ============================================================================
 * MÃ GOOGLE APPS SCRIPT NHẬN LEAD PROCOACHING AN TOÀN (CHỐNG FORMULA INJECTION)
 * ============================================================================
 * Hướng dẫn cài đặt:
 * 1. Tạo 1 file Google Sheets mới trên Google Drive.
 * 2. Chọn: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Đặt mã bí mật WEBHOOK_SECRET bên dưới trùng với GOOGLE_SHEET_WEBHOOK_SECRET trên Vercel.
 * 4. Bấm Triển khai (Deploy) -> Ứng dụng web (Web app) -> Execute as: Me | Access: Anyone.
 * 5. Dán Web App URL vào biến GOOGLE_SHEET_WEBHOOK_URL trên Vercel.
 */

var WEBHOOK_SECRET = ''; // Điền chuỗi bí mật tùy chọn của bạn (trùng với GOOGLE_SHEET_WEBHOOK_SECRET)

function sanitizeCell(val) {
  if (val === null || val === undefined) return '';
  var str = String(val).trim();
  // Chặn thực thi công thức độc hại (=, +, -, @) trong Google Sheets
  if (/^[=+\-@|\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    if (WEBHOOK_SECRET && data.secret !== WEBHOOK_SECRET) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Thời gian đăng ký',
        'Tệp khách hàng',
        'Họ và tên',
        'Số điện thoại Zalo',
        'Mở nhanh Zalo',
        'Gói quan tâm',
        'Chỉ số tham khảo',
        'Ghi chú mục tiêu',
        'Trang nguồn',
        'UTM Source',
        'UTM Campaign',
        'Đồng ý bảo mật',
        'Trạng thái chăm sóc'
      ]);
      sheet.getRange(1, 1, 1, 13).setFontWeight('bold');
    }

    sheet.appendRow([
      sanitizeCell(data.timestamp || new Date().toLocaleString('vi-VN')),
      data.segment === 'office' ? 'Dân văn phòng' : 'Sinh viên (-20%)',
      sanitizeCell(data.fullName),
      "'" + sanitizeCell(data.phone),
      sanitizeCell(data.zaloLink),
      sanitizeCell(data.selectedPackageId),
      sanitizeCell(data.diagnosticSummary),
      sanitizeCell(data.goalNote),
      sanitizeCell(data.sourcePage),
      sanitizeCell(data.utmSource),
      sanitizeCell(data.utmCampaign),
      data.consentGiven ? 'Đã đồng ý' : 'Chưa',
      'Mới đăng ký'
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
