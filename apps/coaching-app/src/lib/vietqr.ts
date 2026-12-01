import { randomBytes } from 'crypto';

// ============================================================================
// HỆ THỐNG TẠO MÃ CHUYỂN KHOẢN & ẢNH VIETQR TỰ ĐỘNG (PROCOACHING P2.5)
// ============================================================================

export interface VietQrConfig {
  configured: boolean;
  bankBin: string;
  bankName: string;
  accountNo: string;
  accountName: string;
}

export function getVietQrConfig(): VietQrConfig {
  const bankBin = process.env.VIETQR_BANK_BIN?.trim() || '';
  const accountNo = process.env.VIETQR_ACCOUNT_NO?.trim() || '';
  const accountName = process.env.VIETQR_ACCOUNT_NAME?.trim() || 'NGO NGUYEN THANH DAT';
  const bankName = process.env.VIETQR_BANK_NAME?.trim() || 'Ngân hàng thụ hưởng';

  return {
    configured: Boolean(bankBin && accountNo),
    bankBin,
    bankName,
    accountNo,
    accountName,
  };
}

/**
 * Sinh mã nội dung chuyển khoản duy nhất dễ đối soát Webhook (VD: PC7K4M9A)
 */
export function generateTransferCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `PC${suffix}`;
}

/**
 * Tạo đường dẫn ảnh mã QR VietQR chuẩn ngân hàng Việt Nam (img.vietqr.io)
 */
export function buildVietQrImageUrl(params: {
  amountVnd: number;
  transferCode: string;
}): string | null {
  const cfg = getVietQrConfig();
  if (!cfg.configured) {
    return null;
  }

  const base = `https://img.vietqr.io/image/${encodeURIComponent(cfg.bankBin)}-${encodeURIComponent(
    cfg.accountNo,
  )}-compact2.png`;

  const qs = new URLSearchParams({
    amount: String(Math.max(0, Math.round(params.amountVnd))),
    addInfo: params.transferCode,
    accountName: cfg.accountName,
  });

  return `${base}?${qs.toString()}`;
}

/**
 * Trích xuất mã giao dịch ProCoaching (PC + 6 ký tự) từ nội dung chuyển khoản SePay / PayOS
 */
export function extractTransferCodeFromDescription(description: string): string | null {
  if (!description) return null;
  // Hỗ trợ cả nội dung có dấu cách, chấm hoặc gạch dưới dính liền (VD: NGUYENVANA_PC8K4M2A)
  const match = description.toUpperCase().match(/(?<![A-Z0-9])PC[A-Z0-9]{6}(?![A-Z0-9])/);
  return match ? match[0] : null;
}
