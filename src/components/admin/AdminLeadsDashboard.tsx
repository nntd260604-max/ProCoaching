'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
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
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import type { LeadStatus } from '@/db/schema';
import type { ClientWithDetails, SessionWithClient } from '@/db/operations-repository';
import type { UtmSummaryRow } from '@/db/growth-repository';
import type { PlanTemplateItem } from '@/data/plan-templates';
import { AdminClientsPanel } from './AdminClientsPanel';
import { AdminSchedulePanel, SerializedTrialBooking } from './AdminSchedulePanel';
import {
  AdminCheckinItem,
  AdminGrowthPanel,
  AdminPromoItem,
  AdminTestimonialItem,
} from './AdminGrowthPanel';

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
  promoCodeUsed?: string;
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
  vietQr: boolean;
  paymentWebhook: boolean;
  vercelBlob: boolean;
  zaloZns: boolean;
}

interface AdminLeadsDashboardProps {
  adminEmail: string;
  initialLeads: SerializedLead[];
  initialClients: ClientWithDetails[];
  initialSessions: SessionWithClient[];
  initialTrialBookings: SerializedTrialBooking[];
  initialCheckins: AdminCheckinItem[];
  initialTestimonials: AdminTestimonialItem[];
  initialUtmSummary: UtmSummaryRow[];
  initialPromos: AdminPromoItem[];
  initialCustomTemplates: PlanTemplateItem[];
  initialNeedsBootstrap: boolean;
  initialDbError: string | null;
  systemStatus: SystemHealth;
}

const STATUS_META: Record<LeadStatus, { label: string; badgeClass: string }> = {
  new: { label: 'Mới đăng ký', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  contacted: { label: 'Đã nhắn Zalo', badgeClass: 'bg-sky-100 text-sky-800 border-sky-200' },
  trial_booked: { label: 'Hẹn tập thử', badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  won: { label: 'Đã chốt học viên', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  lost: { label: 'Chưa phù hợp', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export function AdminLeadsDashboard({
  adminEmail,
  initialLeads,
  initialClients,
  initialSessions,
  initialTrialBookings,
  initialCheckins,
  initialTestimonials,
  initialUtmSummary,
  initialPromos,
  initialCustomTemplates,
  initialNeedsBootstrap,
  initialDbError,
  systemStatus,
}: AdminLeadsDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'leads' | 'clients' | 'schedule' | 'growth'>('leads');
  const [leads, setLeads] = useState<SerializedLead[]>(initialLeads);
  const [clients, setClients] = useState<ClientWithDetails[]>(initialClients);
  const [sessions, setSessions] = useState<SessionWithClient[]>(initialSessions);
  const [trialBookings, setTrialBookings] = useState<SerializedTrialBooking[]>(initialTrialBookings);
  const [checkins, setCheckins] = useState<AdminCheckinItem[]>(initialCheckins);
  const [testimonials, setTestimonials] = useState<AdminTestimonialItem[]>(initialTestimonials);
  const [utmSummary, setUtmSummary] = useState<UtmSummaryRow[]>(initialUtmSummary);
  const [promos, setPromos] = useState<AdminPromoItem[]>(initialPromos);
  const [customTemplates, setCustomTemplates] = useState<PlanTemplateItem[]>(initialCustomTemplates);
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
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  };

  const handleRefreshAll = async () => {
    setRefreshing(true);
    try {
      const [leadsRes, clientsRes, sessionsRes, growthRes, tplRes] = await Promise.all([
        fetch('/api/admin/leads', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/admin/clients', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/admin/sessions', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/admin/growth', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/admin/plan-templates', { cache: 'no-store' }).then((r) => r.json()),
      ]);
      if (leadsRes.ok) {
        setLeads(leadsRes.leads || []);
        setNeedsBootstrap(Boolean(leadsRes.needsBootstrap));
        setDbError(leadsRes.dbError || null);
      }
      if (clientsRes.ok) {
        setClients(clientsRes.clients || []);
      }
      if (sessionsRes.ok) {
        setSessions(sessionsRes.sessions || []);
        setTrialBookings(sessionsRes.trialBookings || []);
      }
      if (growthRes.ok) {
        setCheckins(growthRes.checkins || []);
        setTestimonials(growthRes.testimonials || []);
        setUtmSummary(growthRes.utmSummary || []);
        setPromos(growthRes.promos || []);
      }
      if (tplRes.ok) {
        setCustomTemplates(tplRes.templates || []);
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
        showToast('Đã khởi tạo xong toàn bộ 13 bảng Postgres & 2 gói tập mặc định!');
        await handleRefreshAll();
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
              ? { ...item, status: data.lead.status, coachNote: data.lead.coachNote }
              : item,
          ),
        );
        showToast('Đã lưu cập nhật hồ sơ.');
      } else {
        showToast(data.error || 'Không thể lưu cập nhật hồ sơ.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleConvertLeadToClient = async (lead: SerializedLead) => {
    setBusyId(lead.id);
    try {
      const res = await fetch('/api/admin/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'from_lead', leadId: lead.id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        showToast(
          data.alreadyExists
            ? `${lead.fullName} đã có trong danh sách Học viên!`
            : `Đã chuyển ${lead.fullName} thành Học viên chính thức!`,
        );
        await handleRefreshAll();
        setActiveTab('clients');
      } else {
        showToast(data.error || 'Không thể chuyển sang Học viên.');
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
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || 'Không thể xóa hồ sơ lúc này.');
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
    return {
      totalLeads: leads.length,
      freshLeads: leads.filter((l) => l.status === 'new').length,
      activeClients: clients.length,
      upcomingSessions: sessions.filter((s) => s.status === 'scheduled').length,
    };
  }, [leads, clients, sessions]);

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
            <ShieldCheck className="w-4 h-4" /> ProCoaching Operations CRM (Full-Stack)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-0.5">
            Trung Tâm Điều Hành 1:1
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Đăng nhập: {adminEmail}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Đồng bộ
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

      {toast ? (
        <div className="p-3.5 rounded-2xl bg-slate-950 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      ) : null}

      {/* Thanh trạng thái hạ tầng */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 mr-1">Hạ tầng:</span>
        {[
          { label: 'Neon Postgres', active: systemStatus.postgres },
          { label: 'Telegram', active: systemStatus.telegram },
          { label: 'VietQR', active: systemStatus.vietQr },
          { label: 'SePay Webhook', active: systemStatus.paymentWebhook },
          { label: 'Vercel Blob', active: systemStatus.vercelBlob },
          { label: 'Zalo ZNS', active: systemStatus.zaloZns },
          { label: 'Google Sheets', active: systemStatus.googleSheets },
          { label: 'Upstash Redis', active: systemStatus.upstashRedis },
          { label: 'Turnstile', active: systemStatus.turnstile },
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

      {!systemStatus.postgres ? (
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-5 text-xs sm:text-sm text-amber-950 space-y-1.5">
          <div className="font-extrabold flex items-center gap-2 text-amber-900">
            <Database className="w-5 h-5" />
            Chưa kết nối Neon Postgres (`DATABASE_URL`)
          </div>
          <p>
            Vào <strong>Vercel → Storage → Create Database → Neon Postgres</strong> rồi Redeploy để bật lưu trữ toàn bộ Leads, Học viên, Lịch tập và VietQR.
          </p>
        </div>
      ) : needsBootstrap ? (
        <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-extrabold text-emerald-950">Cần khởi tạo bảng Postgres lần đầu</div>
            <p className="text-xs text-emerald-800 mt-0.5">
              Tự động tạo đủ 13 bảng dữ liệu (Leads, Học viên, Lịch tập, VietQR, Giáo án, Check-in, Đánh giá &amp; Mã ưu đãi).
            </p>
          </div>
          <button
            type="button"
            onClick={handleBootstrapDb}
            disabled={bootstrapping}
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            {bootstrapping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            Khởi Tạo 13 Bảng Database Ngay
          </button>
        </div>
      ) : dbError ? (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800 font-semibold">
          {dbError}
        </div>
      ) : null}

      {/* 4 Thẻ KPI Tổng quan */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Tổng Lead đăng ký</div>
          <div className="font-mono text-2xl font-extrabold text-slate-950 mt-1">
            {stats.totalLeads}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-amber-700 font-semibold">Lead Mới chưa nhắn</div>
          <div className="font-mono text-2xl font-extrabold text-amber-600 mt-1">
            {stats.freshLeads}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-emerald-700 font-semibold">Học viên chính thức</div>
          <div className="font-mono text-2xl font-extrabold text-emerald-600 mt-1">
            {stats.activeClients}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-sky-700 font-semibold">Buổi tập đã lên lịch</div>
          <div className="font-mono text-2xl font-extrabold text-sky-600 mt-1">
            {stats.upcomingSessions}
          </div>
        </div>
      </div>

      {/* Thanh chuyển 3 Tab Vận Hành */}
      <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-slate-200/70 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('leads')}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'leads' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Khách Đăng Ký ({leads.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clients')}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'clients' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Học Viên &amp; VietQR ({clients.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'schedule' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Lịch Tập 90p &amp; Điểm Danh ({sessions.length + trialBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('growth')}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'growth' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Check-in &amp; Tăng Trưởng ({checkins.length + testimonials.length})
        </button>
      </div>

      {/* NỘI DUNG TAB 1: LEADS */}
      {activeTab === 'leads' ? (
        <div className="space-y-4">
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
                  className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {st === 'all' ? 'Tất cả trạng thái' : STATUS_META[st].label}
                </button>
              ))}
            </div>
          </div>

          {filteredLeads.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              Chưa có hồ sơ khách đăng ký nào khớp bộ lọc.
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
                          {lead.promoCodeUsed ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                              Mã: {lead.promoCodeUsed}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="font-mono font-bold text-slate-900">{lead.phone}</span>
                          <span>• {createdFormatted}</span>
                          <span>• Trang: {lead.sourcePage}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleConvertLeadToClient(lead)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          Chuyển thành Học viên
                        </button>
                        <a
                          href={`https://zalo.me/${encodeURIComponent(lead.phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Zalo
                        </a>
                        <a
                          href={`tel:${lead.phone}`}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <select
                          aria-label={`Trạng thái của ${lead.fullName}`}
                          value={stKey}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleUpdateLead(lead.id, { status: e.target.value as LeadStatus })
                          }
                          className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 outline-none"
                        >
                          <option value="new">Mới đăng ký</option>
                          <option value="contacted">Đã nhắn Zalo</option>
                          <option value="trial_booked">Hẹn tập thử</option>
                          <option value="won">Đã chốt</option>
                          <option value="lost">Chưa phù hợp</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead.id, lead.fullName)}
                          disabled={isBusy}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Xóa hồ sơ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {lead.diagnosticSummary || lead.goalNote ? (
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs text-slate-700">
                        {lead.diagnosticSummary ? (
                          <div>
                            <strong>Chỉ số đính kèm:</strong> {lead.diagnosticSummary}
                          </div>
                        ) : null}
                        {lead.goalNote ? (
                          <div>
                            <strong>Ghi chú khách:</strong> {lead.goalNote}
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Ghi chú nội bộ của Thành Đạt..."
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
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" /> Lưu ghi chú
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* NỘI DUNG TAB 2: HỌC VIÊN & VIETQR */}
      {activeTab === 'clients' ? (
        <AdminClientsPanel
          clients={clients}
          customTemplates={customTemplates}
          onTemplatesChange={setCustomTemplates}
          onRefresh={handleRefreshAll}
          onToast={showToast}
        />
      ) : null}

      {/* NỘI DUNG TAB 3: LỊCH TẬP 90 PHÚT & ĐIỂM DANH */}
      {activeTab === 'schedule' ? (
        <AdminSchedulePanel
          clients={clients}
          sessions={sessions}
          trialBookings={trialBookings}
          onRefresh={handleRefreshAll}
          onToast={showToast}
        />
      ) : null}

      {/* NỘI DUNG TAB 4: CHECK-IN, TESTIMONIAL THẬT, UTM & MÃ ƯU ĐÃI */}
      {activeTab === 'growth' ? (
        <AdminGrowthPanel
          checkins={checkins}
          testimonials={testimonials}
          utmSummary={utmSummary}
          promos={promos}
          onRefresh={handleRefreshAll}
          onToast={showToast}
        />
      ) : null}
    </div>
  );
}
