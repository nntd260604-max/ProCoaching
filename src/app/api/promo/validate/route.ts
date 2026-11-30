import { NextRequest, NextResponse } from 'next/server';
import { validatePromoCode } from '@/db/growth-repository';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`promo_check:${ip}`, 20, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { valid: false, error: 'Bạn kiểm tra mã quá nhanh. Vui lòng thử lại sau.' },
      { status: 429 },
    );
  }

  const code = request.nextUrl.searchParams.get('code') || '';
  const result = await validatePromoCode(code);
  return NextResponse.json(result);
}
