import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { extractTransferCodeFromDescription } from '@/lib/vietqr';
import { confirmPaymentByCode } from '@/db/operations-repository';
import { escapeHtml, sendRawTelegramHtml } from '@/lib/notifications';

function verifyWebhookSecret(request: NextRequest): boolean {
  const expected = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!expected) {
    // Fail-closed: từ chối mọi webhook tự động nếu chưa thiết lập PAYMENT_WEBHOOK_SECRET
    return false;
  }

  const authHeader = request.headers.get('authorization')?.trim() || '';
  const customHeader = request.headers.get('x-webhook-secret')?.trim() || '';

  // Hỗ trợ chuẩn SePay ("Apikey <secret>") lẫn Bearer / Header tùy chỉnh
  let provided = customHeader;
  if (!provided && authHeader.toLowerCase().startsWith('apikey ')) {
    provided = authHeader.slice(7).trim();
  } else if (!provided && authHeader.toLowerCase().startsWith('bearer ')) {
    provided = authHeader.slice(7).trim();
  }

  if (!provided) return false;
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

/**
 * Webhook tự động xác nhận chuyển khoản VietQR từ SePay / PayOS
 */
export async function POST(request: NextRequest) {
  try {
    if (!verifyWebhookSecret(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized webhook' }, { status: 401 });
    }

    const payload = (await request.json()) as Record<string, unknown>;

    // Tương thích payload của SePay (content, transferAmount, transferType) và PayOS (data.description, data.amount)
    const nestedData =
      payload.data && typeof payload.data === 'object'
        ? (payload.data as Record<string, unknown>)
        : null;

    if (payload.transferType && payload.transferType !== 'in') {
      return NextResponse.json({ ok: true, ignored: 'outgoing_transfer' });
    }

    const rawDescription = String(
      payload.content ||
        payload.description ||
        nestedData?.description ||
        '',
    );
    const rawAmountInput = payload.transferAmount ?? payload.amount ?? nestedData?.amount;
    if (
      rawAmountInput === undefined ||
      rawAmountInput === null ||
      (typeof rawAmountInput === 'string' && rawAmountInput.trim() === '')
    ) {
      return NextResponse.json(
        { ok: false, error: 'Thiếu số tiền chuyển khoản trong webhook.' },
        { status: 400 },
      );
    }

    const rawAmount = Number(rawAmountInput);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      return NextResponse.json(
        { ok: false, error: 'Số tiền chuyển khoản trong webhook không hợp lệ.' },
        { status: 400 },
      );
    }

    const transferCode = extractTransferCodeFromDescription(rawDescription);
    if (!transferCode) {
      return NextResponse.json({ ok: true, matched: false, reason: 'no_procoaching_code' });
    }

    const confirmed = await confirmPaymentByCode({
      transferCode,
      receivedAmountVnd: Math.round(rawAmount),
    });

    if (!confirmed.ok) {
      return NextResponse.json({ ok: false, error: confirmed.error }, { status: 400 });
    }

    if (!confirmed.alreadyConfirmed) {
      const msg = [
        `<b>💰 ĐÃ NHẬN CHUYỂN KHOẢN VIETQR — KÍCH HOẠT GÓI TỰ ĐỘNG</b>`,
        `━━━━━━━━━━━━━━━━━━`,
        `• <b>Học viên:</b> ${escapeHtml(confirmed.clientName || '')}`,
        `• <b>Gói tập:</b> ${escapeHtml(confirmed.packageName || '')}`,
        `• <b>Mã đối soát:</b> <code>${escapeHtml(transferCode)}</code>`,
        `• <b>Số tiền:</b> <b>${(confirmed.amountVnd || 0).toLocaleString('vi-VN')}đ</b>`,
      ].join('\n');

      await sendRawTelegramHtml(msg);
    }

    return NextResponse.json({
      ok: true,
      matched: true,
      transferCode,
      alreadyConfirmed: Boolean(confirmed.alreadyConfirmed),
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid webhook payload' }, { status: 400 });
  }
}
