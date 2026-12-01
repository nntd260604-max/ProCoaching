import { z } from 'zod';

/**
 * Chuẩn hóa số điện thoại Việt Nam:
 * "+84 962.708.054" -> "0962708054"
 */
export function normalizeVietnamesePhone(raw: string): string {
  const digitsAndPlus = raw.trim().replace(/[\s.\-()]/g, '');
  if (digitsAndPlus.startsWith('+84')) {
    return '0' + digitsAndPlus.slice(3);
  }
  if (digitsAndPlus.startsWith('84') && digitsAndPlus.length === 11) {
    return '0' + digitsAndPlus.slice(2);
  }
  return digitsAndPlus;
}

export const VIETNAMESE_PHONE_REGEX = /^0(3|5|7|8|9)[0-9]{8}$/;

export const LeadSubmissionSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập họ tên hoặc tên gọi của bạn (ít nhất 2 ký tự).')
    .max(80, 'Họ tên quá dài.'),
  phone: z
    .string()
    .transform(normalizeVietnamesePhone)
    .refine((val) => VIETNAMESE_PHONE_REGEX.test(val), {
      message: 'Vui lòng nhập số điện thoại Zalo hợp lệ gồm 10 chữ số (VD: 0962708054).',
    }),
  segment: z.enum(['office', 'student']),
  selectedPackageId: z.enum(['goi-cuu-non', 'goi-su-tu']).default('goi-cuu-non'),
  goalNote: z.string().trim().max(500).optional().default(''),
  diagnosticSummary: z.string().trim().max(500).optional().default(''),
  sourcePage: z.string().trim().max(120).default('/'),
  utmSource: z.string().trim().max(100).optional().default(''),
  utmMedium: z.string().trim().max(100).optional().default(''),
  utmCampaign: z.string().trim().max(150).optional().default(''),
  promoCodeUsed: z
    .string()
    .trim()
    .max(32)
    .optional()
    .default('')
    .transform((v) => v.toUpperCase()),
  consentGiven: z.literal(true, {
    error: 'Vui lòng tích chọn đồng ý chính sách bảo mật dữ liệu trước khi gửi.',
  }),
  turnstileToken: z.string().max(2048).optional().default(''),
  // Honeypot ẩn chống bot tự động (người thật sẽ luôn để trống)
  websiteUrl: z.string().max(200).optional().default(''),
});

export type LeadSubmissionInput = z.input<typeof LeadSubmissionSchema>;
export type ValidatedLead = z.output<typeof LeadSubmissionSchema>;
