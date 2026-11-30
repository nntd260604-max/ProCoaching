/**
 * P4.4: Cổng gửi tin nhắn nhắc lịch Zalo OA / ZNS (Zalo Notification Service).
 * Tự động bỏ qua an toàn ('skipped') khi Coach chưa đăng ký Zalo OA hoặc chưa điền biến môi trường.
 */

export function formatZaloZnsPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/[^\d]/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `84${digits.slice(1)}`;
  }
  if (digits.startsWith('84') && digits.length === 11) {
    return digits;
  }
  return digits;
}

export function isZaloZnsConfigured(): boolean {
  return Boolean(
    process.env.ZALO_OA_ACCESS_TOKEN?.trim() && process.env.ZALO_ZNS_TEMPLATE_ID?.trim(),
  );
}

export async function sendZaloZnsReminder(params: {
  phone: string;
  clientName: string;
  sessionTimeVN: string;
  trackingId: string;
}): Promise<'sent' | 'skipped' | 'failed'> {
  const accessToken = process.env.ZALO_OA_ACCESS_TOKEN?.trim();
  const templateId = process.env.ZALO_ZNS_TEMPLATE_ID?.trim();

  if (!accessToken || !templateId) {
    return 'skipped';
  }

  const znsPhone = formatZaloZnsPhone(params.phone);
  if (!/^84\d{9}$/.test(znsPhone)) {
    return 'failed';
  }

  try {
    const response = await fetch('https://business.openapi.zalo.me/message/template', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        access_token: accessToken,
      },
      body: JSON.stringify({
        phone: znsPhone,
        template_id: templateId,
        template_data: {
          customer_name: params.clientName,
          session_time: params.sessionTimeVN,
          coach_name: 'Ngô Nguyễn Thành Đạt',
          brand_name: 'ProCoaching',
        },
        tracking_id: params.trackingId,
      }),
    });

    if (!response.ok) return 'failed';
    const data = (await response.json()) as { error?: number };
    return data.error === 0 ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
