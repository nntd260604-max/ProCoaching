import { and, desc, eq, lt, sql } from 'drizzle-orm';
import { getDb } from './index';
import { leads, promoCodes } from './schema';

export interface UtmSummaryRow {
  source: string;
  campaign: string;
  totalLeads: number;
  wonLeads: number;
}

/**
 * P4.2: Thống kê nguồn khách hàng theo UTM (utm_source / utm_campaign)
 */
export async function getUtmAttributionSummary(): Promise<UtmSummaryRow[]> {
  const db = getDb();
  if (!db) return [];

  try {
    const rows = await db.select().from(leads).limit(1000);
    const map = new Map<string, UtmSummaryRow>();

    for (const r of rows) {
      const source = r.utmSource.trim() || `Trực tiếp (${r.sourcePage || '/'})`;
      const campaign = r.utmCampaign.trim() || '—';
      const key = `${source}::${campaign}`;
      const existing = map.get(key) || { source, campaign, totalLeads: 0, wonLeads: 0 };
      existing.totalLeads += 1;
      if (r.status === 'won') existing.wonLeads += 1;
      map.set(key, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.totalLeads - a.totalLeads);
  } catch {
    return [];
  }
}

/**
 * P4.5: Quản lý Mã giới thiệu bạn bè & Mã ưu đãi học phí
 */
export async function listPromoCodesForAdmin() {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db.select().from(promoCodes).orderBy(desc(promoCodes.createdAt)).limit(50);
    return rows.map((p) => ({
      code: p.code,
      description: p.description,
      discountType: p.discountType,
      discountValue: p.discountValue,
      maxUses: p.maxUses,
      usedCount: p.usedCount,
      active: p.active,
      expiresAt: p.expiresAt,
    }));
  } catch {
    return [];
  }
}

export async function createPromoCodeRecord(params: {
  code: string;
  description: string;
  discountType: 'percent' | 'fixed_vnd';
  discountValue: number;
  maxUses: number;
  expiresAt?: string | null;
}) {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa được kết nối.' };

  const normalized = params.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (normalized.length < 3) {
    return { ok: false, error: 'Mã ưu đãi phải dài tối thiểu 3 ký tự (chữ in hoa/số).' };
  }

  try {
    await db.insert(promoCodes).values({
      code: normalized,
      description: params.description,
      discountType: params.discountType,
      discountValue: params.discountValue,
      maxUses: params.maxUses,
      expiresAt: params.expiresAt || null,
      active: true,
    });
    return { ok: true, code: normalized };
  } catch {
    return { ok: false, error: 'Mã này đã tồn tại hoặc không thể lưu.' };
  }
}

export async function validatePromoCode(codeRaw: string): Promise<{
  valid: boolean;
  code?: string;
  discountType?: string;
  discountValue?: number;
  description?: string;
  error?: string;
}> {
  const db = getDb();
  if (!db) return { valid: false, error: 'Chưa kết nối hệ thống mã ưu đãi.' };

  const code = codeRaw.trim().toUpperCase();
  if (!code) return { valid: false, error: 'Vui lòng nhập mã ưu đãi.' };

  try {
    const [promo] = await db.select().from(promoCodes).where(eq(promoCodes.code, code)).limit(1);
    if (!promo || !promo.active) {
      return { valid: false, error: 'Mã ưu đãi không tồn tại hoặc đã tạm ngưng.' };
    }
    if (promo.usedCount >= promo.maxUses) {
      return { valid: false, error: 'Mã ưu đãi đã hết lượt sử dụng.' };
    }
    const todayVN = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (promo.expiresAt && promo.expiresAt < todayVN) {
      return { valid: false, error: 'Mã ưu đãi đã hết hạn.' };
    }

    return {
      valid: true,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      description: promo.description,
    };
  } catch {
    return { valid: false, error: 'Không thể kiểm tra mã ưu đãi lúc này.' };
  }
}

export async function incrementPromoCodeUse(codeRaw: string): Promise<boolean> {
  const db = getDb();
  const code = codeRaw.trim().toUpperCase();
  if (!db || !code) return false;
  try {
    // Atomic increment chỉ cộng khi active=true và usedCount < maxUses (chống race condition BUG-13)
    const updated = await db
      .update(promoCodes)
      .set({ usedCount: sql`${promoCodes.usedCount} + 1` })
      .where(
        and(
          eq(promoCodes.code, code),
          eq(promoCodes.active, true),
          lt(promoCodes.usedCount, promoCodes.maxUses),
        ),
      )
      .returning({ code: promoCodes.code });
    return updated.length > 0;
  } catch {
    return false;
  }
}

export async function togglePromoCodeActive(
  codeRaw: string,
  active: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa được kết nối.' };
  const code = codeRaw.trim().toUpperCase();
  try {
    await db.update(promoCodes).set({ active }).where(eq(promoCodes.code, code));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể cập nhật trạng thái mã ưu đãi.' };
  }
}

export function applyPromoDiscount(
  basePriceVnd: number,
  discountType: string,
  discountValue: number,
): number {
  if (discountValue <= 0) return basePriceVnd;
  if (discountType === 'percent') {
    const pct = Math.min(50, discountValue); // Khóa tối đa 50% bảo vệ biên lợi nhuận
    return Math.max(0, Math.round(basePriceVnd * (1 - pct / 100)));
  }
  return Math.max(0, basePriceVnd - discountValue);
}
