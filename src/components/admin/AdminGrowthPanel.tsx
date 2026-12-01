'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  MessageSquareQuote,
  Plus,
  Send,
  Tag,
} from 'lucide-react';
import type { UtmSummaryRow } from '@/db/growth-repository';

export interface AdminCheckinItem {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  weekStartDate: string;
  sleepHoursAvg: number;
  energyScore: number;
  adherenceScore: number;
  strengthNotes: string;
  challenges: string;
  coachFeedback: string;
  createdAt: string;
}

export interface AdminTestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  segment: string;
  content: string;
  consentToPublish: boolean;
  approvedByCoach: boolean;
  createdAt: string;
}

export interface AdminPromoItem {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
}

interface AdminGrowthPanelProps {
  checkins: AdminCheckinItem[];
  testimonials: AdminTestimonialItem[];
  utmSummary: UtmSummaryRow[];
  promos: AdminPromoItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminGrowthPanel({
  checkins,
  testimonials,
  utmSummary,
  promos,
  onRefresh,
  onToast,
}: AdminGrowthPanelProps) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Form tạo mã ưu đãi / giới thiệu (P4.5)
  const [promoCode, setPromoCode] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed_vnd'>('fixed_vnd');
  const [discountValue, setDiscountValue] = useState('100000');
  const [maxUses, setMaxUses] = useState('20');
  const [expiresAt, setExpiresAt] = useState('');
  const [creatingPromo, setCreatingPromo] = useState(false);

  const handleReplyCheckin = async (id: string) => {
    const text = (replyDrafts[id] ?? '').trim();
    if (text.length < 2) {
      onToast('Vui lòng nhập nội dung phản hồi cho học viên.');
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/checkins/${id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coachFeedback: text }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onToast('Đã gửi phản hồi Check-in lên Cổng Học Viên!');
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể gửi phản hồi.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleTestimonial = async (item: AdminTestimonialItem) => {
    if (!item.consentToPublish && !item.approvedByCoach) {
      onToast('Học viên chưa tích xác nhận đồng ý đăng công khai — không được duyệt hiển thị.');
      return;
    }
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/testimonials/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: !item.approvedByCoach }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onToast(
          !item.approvedByCoach
            ? 'Đã duyệt hiển thị cảm nhận thật lên Trang chủ!'
            : 'Đã ẩn cảm nhận khỏi Trang chủ.',
        );
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể cập nhật trạng thái duyệt.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingPromo(true);
    try {
      const res = await fetch('/api/admin/promos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: promoCode,
          description: promoDesc,
          discountType,
          discountValue: Number.parseInt(discountValue, 10) || 0,
          maxUses: Number.parseInt(maxUses, 10) || 20,
          expiresAt: expiresAt.trim() ? expiresAt.trim() : null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setPromoCode('');
        setPromoDesc('');
        setExpiresAt('');
        onToast(`Đã tạo mã ưu đãi ${data.code} thành công!`);
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể tạo mã ưu đãi.');
      }
    } finally {
      setCreatingPromo(false);
    }
  };

  const handleTogglePromoActive = async (promo: AdminPromoItem) => {
    setBusyId(`promo:${promo.code}`);
    try {
      const res = await fetch('/api/admin/promos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promo.code, active: !promo.active }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onToast(
          !promo.active
            ? `Đã kích hoạt lại mã ${promo.code}!`
            : `Đã tạm ngưng mã ${promo.code}.`,
        );
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể cập nhật trạng thái mã ưu đãi.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      onToast(`Đã copy mã ưu đãi: ${code}`);
    } catch {
      onToast(`Mã ưu đãi: ${code}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. CHECK-IN HÀNG TUẦN (P3.4) */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">
              Weekly Check-in Học Viên ({checkins.length})
            </h2>
            <p className="text-xs text-slate-500">
              Theo dõi giấc ngủ, năng lượng, độ tuân thủ và phản hồi điều chỉnh giáo án trực tiếp.
            </p>
          </div>
        </div>

        {checkins.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs sm:text-sm text-slate-500">
            Chưa có học viên nào gửi báo cáo Check-in tuần qua Cổng Học Viên (/hoc-vien).
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {checkins.map((c) => {
              const draft = replyDrafts[c.id] ?? c.coachFeedback;
              const isBusy = busyId === c.id;
              return (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-slate-950 text-sm">{c.clientName}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Tuần: {c.weekStartDate} • {c.clientPhone}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        c.coachFeedback
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {c.coachFeedback ? 'Đã phản hồi' : 'Chờ Coach xem'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Ngủ TB</div>
                      <div className="font-mono text-sm font-extrabold text-slate-900">
                        {c.sleepHoursAvg}h
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Năng lượng</div>
                      <div className="font-mono text-sm font-extrabold text-emerald-700">
                        {c.energyScore}/5
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Tuân thủ</div>
                      <div className="font-mono text-sm font-extrabold text-sky-700">
                        {c.adherenceScore}/5
                      </div>
                    </div>
                  </div>

                  {c.strengthNotes ? (
                    <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl">
                      <strong>Tạ &amp; Điểm tốt:</strong> {c.strengthNotes}
                    </div>
                  ) : null}
                  {c.challenges ? (
                    <div className="text-xs text-amber-900 bg-amber-50/70 p-3 rounded-xl">
                      <strong>Khó khăn tuần qua:</strong> {c.challenges}
                    </div>
                  ) : null}

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Nhận xét & điều chỉnh tuần tới cho học viên..."
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 text-xs outline-none"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReplyCheckin(c.id)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      Gửi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. DUYỆT TESTIMONIAL THẬT (P4.1) */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">
              Cảm Nhận Học Viên Thật ({testimonials.length})
            </h2>
            <p className="text-xs text-slate-500">
              Chỉ hiển thị trên Trang chủ khi học viên xác nhận đồng ý chia sẻ công khai và Coach duyệt.
            </p>
          </div>
        </div>

        {testimonials.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs sm:text-sm text-slate-500">
            Chưa có cảm nhận nào được gửi từ học viên thật (Trang chủ sẽ ẩn hoàn toàn mục này để đảm bảo trung thực 100%).
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testimonials.map((t) => {
              const isBusy = busyId === t.id;
              return (
                <div
                  key={t.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-slate-950 text-sm">{t.authorName}</div>
                      <div className="text-xs text-slate-500">
                        {t.authorRole || (t.segment === 'student' ? 'Sinh viên' : 'Dân văn phòng')}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        t.consentToPublish
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {t.consentToPublish ? '✓ Đã xin phép đăng' : 'Chưa cho phép đăng'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    “{t.content}”
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-bold text-slate-500">
                      Trạng thái:{' '}
                      <strong className={t.approvedByCoach ? 'text-emerald-700' : 'text-slate-700'}>
                        {t.approvedByCoach ? 'Đang hiển thị trên Web' : 'Đang ẩn'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || (!t.consentToPublish && !t.approvedByCoach)}
                      onClick={() => handleToggleTestimonial(t)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40 ${
                        t.approvedByCoach
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {t.approvedByCoach ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Ẩn đi
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Duyệt đăng Web
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. MÃ ƯU ĐÃI & GIỚI THIỆU BẠN BÈ (P4.5) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-600" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-950">
                Mã Ưu Đãi &amp; Giới Thiệu Bạn Bè ({promos.length})
              </h2>
              <p className="text-xs text-slate-500">
                Tạo mã giảm học phí cho học viên cũ giới thiệu bạn bè hoặc chiến dịch ngắn hạn.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreatePromo} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Mã (VD: BANBE100K, SVTDM10)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs uppercase outline-none"
              />
              <input
                type="text"
                placeholder="Mô tả ngắn (VD: Giảm 100k học viên giới thiệu)"
                value={promoDesc}
                onChange={(e) => setPromoDesc(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed_vnd')}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold outline-none"
              >
                <option value="fixed_vnd">Giảm tiền (VNĐ)</option>
                <option value="percent">Giảm % (tối đa 50%)</option>
              </select>
              <input
                type="number"
                required
                min={1}
                max={discountType === 'percent' ? 50 : 2000000}
                placeholder={discountType === 'percent' ? 'Giảm % (1-50)' : 'Giảm tiền (VNĐ)'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs outline-none"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Số lượt"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs outline-none"
              />
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs outline-none"
                title="Ngày hết hạn (bỏ trống nếu không giới hạn)"
              />
            </div>

            <button
              type="submit"
              disabled={creatingPromo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              {creatingPromo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Tạo Mã Ưu Đãi
            </button>
          </form>

          {promos.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">Chưa có mã ưu đãi nào.</p>
          ) : (
            <div className="space-y-2">
              {promos.map((p) => (
                <div
                  key={p.code}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-slate-950">{p.code}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                        {p.discountType === 'percent'
                          ? `-${Math.min(50, p.discountValue)}%`
                          : `-${p.discountValue.toLocaleString('vi-VN')}đ`}
                      </span>
                      {!p.active ? (
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-bold text-[10px]">
                          Tạm ngưng
                        </span>
                      ) : null}
                    </div>
                    {p.description ? (
                      <div className="text-[11px] text-slate-500 mt-0.5">{p.description}</div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-600">
                      Dùng {p.usedCount}/{p.maxUses}
                      {p.expiresAt ? ` • HSD ${p.expiresAt}` : ''}
                    </span>
                    <button
                      type="button"
                      disabled={busyId === `promo:${p.code}`}
                      onClick={() => handleTogglePromoActive(p)}
                      className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                        p.active
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      {p.active ? 'Tạm ngưng' : 'Kích hoạt'}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyCode(p.code)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. THỐNG KÊ UTM ATTRIBUTION (P4.2) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-950">
                Đo Lường Nguồn Khách (UTM)
              </h2>
              <p className="text-xs text-slate-500">
                Tự động gom Lead theo utm_source &amp; utm_campaign để biết kênh nào chốt tốt nhất.
              </p>
            </div>
          </div>

          {utmSummary.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              Chưa có dữ liệu Lead để thống kê nguồn UTM.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-2 font-bold">Nguồn / Chiến dịch</th>
                    <th className="py-2 px-2 font-bold text-right">Lead</th>
                    <th className="py-2 pl-2 font-bold text-right">Chốt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {utmSummary.map((row) => {
                    const rate =
                      row.totalLeads > 0 ? Math.round((row.wonLeads / row.totalLeads) * 100) : 0;
                    return (
                      <tr key={`${row.source}-${row.campaign}`}>
                        <td className="py-2.5 pr-2">
                          <div className="font-bold text-slate-900">{row.source}</div>
                          <div className="text-[11px] text-slate-500">{row.campaign}</div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">
                          {row.totalLeads}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-bold text-emerald-700">
                          {row.wonLeads}{' '}
                          <span className="text-[10px] text-slate-400">({rate}%)</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Mẹo gắn link quảng cáo/Facebook: thêm{' '}
              <code className="font-mono bg-white px-1 rounded">?utm_source=facebook&amp;utm_campaign=vanphong</code>{' '}
              vào cuối URL Landing Page để theo dõi tự động.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
