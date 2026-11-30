'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Database,
  Loader2,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { LeadStatus } from '@/db/schema';

export interface SerializedLead {
  id: string;
  fullName: string;
  phone: string;
  segment: string;
  selectedPackageId: string;
  diagnosticSummary: string;
  goalNote: string;
  sourcePage: string;
  utmSource: string;
  utmCampaign: string;
  status: string;
  coachNote: string;
  createdAt: string;
}

export interface SystemHealth {
  postgres: boolean;
  telegram: boolean;
  googleSheets: boolean;
  upstashRedis: boolean;
  turnstile: boolean;
}

interface AdminLeadsDashboardProps {
  adminEmail: string;
  initialLeads: SerializedLead[];
  initialNeedsBootstrap: boolean;
  initialDbError: string | null;
  systemStatus: SystemHealth;
}

const STATUS_META: Record<
  LeadStatus,
  { label: string; badgeClass: string }
> = {
  new: { label: 'Mới đăng ký', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  contacted: { label: 'Đã nhắn Zalo', badgeClass: 'bg-sky-100 text-sky-800 border-sky-200' },
  trial_booked: { label: 'Hẹn tập thử', badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  won: { label: 'Đã chốt học viên', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  lost: { label: 'Chưa phù hợp', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export function AdminLeadsDashboard({
  adminEmail,
  initialLeads,
  initialNeedsBootstrap,
  initialDbError,
  systemStatus,
}: AdminLeadsDashboardProps) {
  const router = useRouter();
  const [leads, setLeads] = useState<SerializedLead[]>(initialLeads);
  const [needsBootstrap, setNeedsBootstrap] = useState(initialNeedsBootstrap);
  const [dbError, setDbError] = useState<string | null>(initialDbError);
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'office' | 'student'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/leads', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.ok) {
        setLeads(data.leads || []);
        setNeedsBootstrap(Boolean(data.needsBootstrap));
        setDbError(data.dbError || null);
        showToast('Đã đồng bộ danh sách khách hàng mới nhất.');
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleBootstrapDb = async () => {
    setBootstrapping(true);
    try {
      const res = await fetch('/api/admin/bootstrap-db', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.ok) {
        setNeedsBootstrap(false);
        setDbError(null);
        showToast('Đã khởi tạo xong 7 bảng Postgres & 2 gói tập mặc định!');
        await handleRefresh();
      } else {
        showToast(data.error || 'Khởi tạo bảng thất bại.');
      }
    } finally {
      setBootstrapping(false);
    }
  };

  const handleUpdateLead = async (
    id: string,
    patch: { status?: LeadStatus; coachNote?: string },
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.lead) {
        setLeads((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: data.lead.status,
                  coachNote: data.lead.coachNote,
                }
              : item,
          ),
        );
        showToast('Đã lưu cập nhật hồ sơ.');
      } else {
        showToast(data.error || 'Không thể lưu thay đổi.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteLead = async (id: string, name: string) => {
    if (!window.confirm(`Xóa hồ sơ đăng ký của "${name}"?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setLeads((prev) => prev.filter((item) => item.id !== id));
        showToast('Đã xóa hồ sơ khỏi danh sách.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const stats = useMemo(() => {
    const total = leads.length;
    const fresh = leads.filter((l) => l.status === 'new').length;
    const trial = leads.filter((l) => l.status === 'trial_booked').length;
    const won = leads.filter((l) => l.status === 'won').length;
    return { total, fresh, trial, won };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (segmentFilter !== 'all' && l.segment !== segmentFilter) return false;
      if (q) {
        const hay = `${l.fullName} ${l.phone} ${l.goalNote} ${l.coachNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, statusFilter, segmentFilter, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <ShieldCheck className="w-4 h-4" /> ProCoaching Mini-CRM
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-0.5">
            Quản Lý Khách Hàng Đăng Ký
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Đăng nhập: {adminEmail}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-rose-600 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast ? (
        <div className="p-3.5 rounded-2xl bg-slate-950 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      ) : null}

      {/* Trạng thái hạ tầng kết nối */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-bold text-slate-500 mr-1">Hạ tầng:</span>
        {[
          { label: 'Neon Postgres', active: systemStatus.postgres },
          { label: 'Telegram Bot', active: systemStatus.telegram },
          { label: 'Google Sheets', active: systemStatus.googleSheets },
          { label: 'Upstash Redis', active: systemStatus.upstashRedis },
          { label: 'Turnstile Anti-Bot', active: systemStatus.turnstile },
        ].map((item) => (
          <span
            key={item.label}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              item.active
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                item.active ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {item.label}
          </span>
        ))}
      </div>

      {/* Hướng dẫn kết nối hoặc nút 1 chạm tạo bảng Postgres */}
      {!systemStatus.postgres ? (
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-5 sm:p-6 space-y-2 text-sm text-amber-950">
          <div className="font-extrabold flex items-center gap-2 text-amber-900">
            <Database className="w-5 h-5" />
            Chưa kết nối cơ sở dữ liệu Neon Postgres (`DATABASE_URL`)
          </div>
          <p className="text-xs sm:text-sm leading-relaxed">
            Để tự động lưu danh sách khách hàng vào trang Quản trị này: vào{' '}
            <strong>Vercel Dashboard → Dự án ProCoaching → Storage → Create Database → Neon Postgres</strong>. Sau khi tạo xong, Vercel sẽ tự thêm biến{' '}
            <code className="font-mono font-bold">DATABASE_URL</code> và redeploy.
          </p>
        </div>
      ) : needsBootstrap ? (
        <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-extrabold text-emerald-950 flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-700" />
              Đã kết nối Postgres! Cần khởi tạo bảng lần đầu
            </div>
            <p className="text-xs text-emerald-800">
              Bấm nút bên cạnh để tạo tự động 7 bảng dữ liệu và nạp sẵn Gói Cừu Non &amp; Gói Sư Tử.
            </p>
          </div>
          <button
            type="button"
            onClick={handleBootstrapDb}
            disabled={bootstrapping}
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            {bootstrapping ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            Khởi Tạo Bảng Database Ngay
          </button>
        </div>
      ) : dbError ? (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800 font-semibold">
          {dbError}
        </div>
      ) : null}

      {/* 4 Thẻ KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Tổng khách đăng ký</div>
          <div className="font-mono text-2xl font-extrabold text-slate-950 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-amber-700 font-semibold">Mới (Chưa nhắn)</div>
          <div className="font-mono text-2xl font-extrabold text-amber-600 mt-1">{stats.fresh}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-indigo-700 font-semibold">Đã hẹn tập thử</div>
          <div className="font-mono text-2xl font-extrabold text-indigo-600 mt-1">{stats.trial}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-emerald-700 font-semibold">Đã chốt học viên</div>
          <div className="font-mono text-2xl font-extrabold text-emerald-600 mt-1">{stats.won}</div>
        </div>
      </div>

      {/* Bộ lọc & Tìm kiếm */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên, SĐT Zalo hoặc ghi chú..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-xs sm:text-sm"
            />
          </div>

          <div className="flex gap-2">
            {(['all', 'office', 'student'] as const).map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegmentFilter(seg)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  segmentFilter === seg
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {seg === 'all' ? 'Mọi tệp' : seg === 'office' ? 'Văn phòng' : 'Sinh viên -20%'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'new', 'contacted', 'trial_booked', 'won', 'lost'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'all' ? 'Tất cả trạng thái' : STATUS_META[st].label}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách hồ sơ Lead */}
      {filteredLeads.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Chưa có hồ sơ khách hàng nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead) => {
            const stKey = (lead.status in STATUS_META ? lead.status : 'new') as LeadStatus;
            const noteVal = draftNotes[lead.id] ?? lead.coachNote;
            const isBusy = busyId === lead.id;
            const createdFormatted = new Intl.DateTimeFormat('vi-VN', {
              dateStyle: 'short',
              timeStyle: 'short',
            }).format(new Date(lead.createdAt));

            return (
              <div
                key={lead.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg font-extrabold text-slate-950">
                        {lead.fullName}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_META[stKey].badgeClass}`}
                      >
                        {STATUS_META[stKey].label}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        {lead.segment === 'student' ? 'Sinh viên (-20%)' : 'Dân văn phòng'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800">
                        {lead.selectedPackageId === 'goi-su-tu' ? 'Gói Sư Tử' : 'Gói Cừu Non'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-900">{lead.phone}</span>
                      <span>• {createdFormatted}</span>
                      <span>• Trang: {lead.sourcePage}</span>
                      {lead.utmSource ? (
                        <span className="text-emerald-700 font-semibold">
                          • UTM: {lead.utmSource}
                          {lead.utmCampaign ? ` / ${lead.utmCampaign}` : ''}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Nút thao tác nhanh: Mở Zalo, Gọi điện, Đổi trạng thái */}
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://zalo.me/${encodeURIComponent(lead.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Mở Zalo
                    </a>
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Gọi
                    </a>
                    <select
                      aria-label={`Đổi trạng thái của ${lead.fullName}`}
                      value={stKey}
                      disabled={isBusy}
                      onChange={(e) =>
                        handleUpdateLead(lead.id, { status: e.target.value as LeadStatus })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 outline-none"
                    >
                      <option value="new">Mới đăng ký</option>
                      <option value="contacted">Đã nhắn Zalo</option>
                      <option value="trial_booked">Hẹn tập thử</option>
                      <option value="won">Đã chốt học viên</option>
                      <option value="lost">Chưa phù hợp</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteLead(lead.id, lead.fullName)}
                      disabled={isBusy}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Xóa hồ sơ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Chi tiết chỉ số & mục tiêu */}
                {lead.diagnosticSummary || lead.goalNote ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs text-slate-700">
                    {lead.diagnosticSummary ? (
                      <div>
                        <strong>Chỉ số đính kèm:</strong> {lead.diagnosticSummary}
                      </div>
                    ) : null}
                    {lead.goalNote ? (
                      <div>
                        <strong>Ghi chú của khách:</strong> {lead.goalNote}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Ghi chú nội bộ của Coach */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Ghi chú riêng của Thành Đạt (VD: hẹn tập thử 18h thứ 5, cần kiểm tra thẻ SV)..."
                    value={noteVal}
                    onChange={(e) =>
                      setDraftNotes((prev) => ({ ...prev, [lead.id]: e.target.value }))
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-xs"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleUpdateLead(lead.id, { coachNote: noteVal })}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    Lưu ghi chú
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
