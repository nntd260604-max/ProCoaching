'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  MessageCircle,
  Plus,
  QrCode,
  UserPlus,
} from 'lucide-react';
import type { ClientWithDetails } from '@/db/operations-repository';
import { COACHING_TIERS, PackageId } from '@/data/pt-profile';

interface AdminClientsPanelProps {
  clients: ClientWithDetails[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminClientsPanel({ clients, onRefresh, onToast }: AdminClientsPanelProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isStudent, setIsStudent] = useState(false);
  const [studentCardVerified, setStudentCardVerified] = useState(false);
  const [healthNotes, setHealthNotes] = useState('');
  const [busy, setBusy] = useState(false);

  // Form gán gói cho 1 học viên
  const [assignClientId, setAssignClientId] = useState<string | null>(null);
  const [packageId, setPackageId] = useState<PackageId>('goi-cuu-non');
  const [applyStudentDiscount, setApplyStudentDiscount] = useState(false);
  const [markPaidImmediately, setMarkPaidImmediately] = useState(false);

  const handleCreateDirectClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'direct',
          fullName,
          phone,
          isStudent,
          studentCardVerified,
          healthNotes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setFullName('');
        setPhone('');
        setHealthNotes('');
        setShowAddForm(false);
        onToast('Đã thêm học viên mới thành công!');
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể thêm học viên.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAssignEnrollment = async (clientId: string) => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          packageId,
          applyStudentDiscount,
          markPaidImmediately,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setAssignClientId(null);
        onToast(
          markPaidImmediately
            ? `Đã kích hoạt gói tập (${data.transferCode})!`
            : `Đã tạo mã VietQR ${data.transferCode} (${Number(data.amountVnd).toLocaleString('vi-VN')}đ)!`,
        );
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể gán gói tập.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmPayment = async (transferCode: string) => {
    if (!window.confirm(`Xác nhận đã nhận tiền cho mã ${transferCode} và kích hoạt gói ngay?`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transferCode }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onToast(`Đã xác nhận thanh toán & kích hoạt gói cho ${transferCode}!`);
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể xác nhận thanh toán.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleVerifyCard = async (client: ClientWithDetails) => {
    setBusy(true);
    try {
      await fetch(`/api/admin/clients/${client.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentCardVerified: !client.studentCardVerified }),
      });
      onToast('Đã cập nhật trạng thái xác minh thẻ sinh viên.');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleCopyPayLink = async (transferCode: string) => {
    const url = `${window.location.origin}/thanh-toan/${transferCode}`;
    try {
      await navigator.clipboard.writeText(url);
      onToast(`Đã copy link quét mã VietQR: ${url}`);
    } catch {
      onToast(`Link thanh toán: ${url}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-950">
            Học Viên Chính Thức &amp; Gói Tập ({clients.length})
          </h2>
          <p className="text-xs text-slate-500">
            Quản lý số buổi còn lại, xác minh thẻ sinh viên (-20%) và tạo link VietQR thanh toán.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Thêm Học Viên Trực Tiếp
        </button>
      </div>

      {showAddForm ? (
        <form
          onSubmit={handleCreateDirectClient}
          className="bg-white rounded-3xl border border-emerald-200 p-5 space-y-3.5 shadow-sm"
        >
          <div className="text-sm font-extrabold text-slate-900">Tạo Hồ Sơ Học Viên Mới</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Họ và tên học viên *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm outline-none"
            />
            <input
              type="tel"
              required
              placeholder="Số điện thoại Zalo *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-mono outline-none"
            />
          </div>
          <input
            type="text"
            placeholder="Ghi chú sức khỏe / chấn thương / mục tiêu..."
            value={healthNotes}
            onChange={(e) => setHealthNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm outline-none"
          />
          <div className="flex flex-wrap gap-4 text-xs text-slate-700">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isStudent}
                onChange={(e) => setIsStudent(e.target.checked)}
                className="accent-emerald-600"
              />
              Là Sinh viên (-20%)
            </label>
            {isStudent ? (
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={studentCardVerified}
                  onChange={(e) => setStudentCardVerified(e.target.checked)}
                  className="accent-emerald-600"
                />
                Đã kiểm tra thẻ sinh viên
              </label>
            ) : null}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Lưu Học Viên
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </form>
      ) : null}

      {clients.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Chưa có học viên nào. Bạn có thể bấm <strong>“Chuyển thành Học viên”</strong> ở tab Khách đăng ký hoặc thêm trực tiếp bên trên.
        </div>
      ) : (
        <div className="space-y-4">
          {clients.map((c) => {
            const isAssigning = assignClientId === c.id;
            return (
              <div
                key={c.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                        {c.fullName}
                      </h3>
                      {c.isStudent ? (
                        <button
                          type="button"
                          onClick={() => handleToggleVerifyCard(c)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                            c.studentCardVerified
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                          title="Bấm để đổi trạng thái kiểm tra thẻ sinh viên"
                        >
                          {c.studentCardVerified ? '✓ Đã xác minh Thẻ SV' : 'Sinh viên (Chưa xem thẻ)'}
                        </button>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                          Dân văn phòng
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-slate-700">{c.phone}</div>
                    {c.healthNotes ? (
                      <p className="text-xs text-slate-500">Ghi chú sức khỏe: {c.healthNotes}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://zalo.me/${encodeURIComponent(c.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Zalo
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setAssignClientId(isAssigning ? null : c.id);
                        setApplyStudentDiscount(c.isStudent);
                      }}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Gán Gói &amp; Tạo VietQR
                    </button>
                  </div>
                </div>

                {/* Form gán gói tập inline */}
                {isAssigning ? (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {COACHING_TIERS.map((tier) => (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setPackageId(tier.id)}
                          className={`p-3 rounded-xl border text-left cursor-pointer ${
                            packageId === tier.id
                              ? 'bg-emerald-50 border-emerald-600'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="text-xs font-extrabold text-slate-900">
                            {tier.name} ({tier.sessionsCount} buổi)
                          </div>
                          <div className="font-mono text-xs font-bold text-emerald-700">
                            {applyStudentDiscount ? tier.studentPrice : tier.standardPrice}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={applyStudentDiscount}
                          onChange={(e) => setApplyStudentDiscount(e.target.checked)}
                          className="accent-emerald-600"
                        />
                        Áp dụng trợ giá Sinh viên (-20%)
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={markPaidImmediately}
                          onChange={(e) => setMarkPaidImmediately(e.target.checked)}
                          className="accent-emerald-600"
                        />
                        Đã thu tiền mặt (kích hoạt gói ngay)
                      </label>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleAssignEnrollment(c.id)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Xác Nhận Tạo Gói Tập
                    </button>
                  </div>
                ) : null}

                {/* Danh sách gói tập của học viên */}
                {c.enrollments.length > 0 ? (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    {c.enrollments.map((enr) => {
                      const pct = Math.min(
                        100,
                        Math.round((enr.sessionsUsed / Math.max(1, enr.sessionsTotal)) * 100),
                      );
                      return (
                        <div
                          key={enr.id}
                          className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-slate-900">
                                {enr.packageName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  enr.status === 'active'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : enr.status === 'pending_payment'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {enr.status === 'active'
                                  ? 'Đang tập'
                                  : enr.status === 'pending_payment'
                                    ? 'Chờ thanh toán'
                                    : enr.status === 'completed'
                                      ? 'Hoàn thành'
                                      : 'Hết hạn'}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-600">
                                {enr.pricePaidVnd.toLocaleString('vi-VN')}đ
                              </span>
                            </div>

                            <div className="text-xs font-mono font-bold text-slate-800">
                              Đã tập {enr.sessionsUsed}/{enr.sessionsTotal} • Còn{' '}
                              <span className="text-emerald-700">{enr.sessionsRemaining} buổi</span>
                              {enr.expiresAt ? ` • Hạn ${enr.expiresAt}` : ''}
                            </div>
                          </div>

                          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          {enr.payment ? (
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                              <span className="font-mono text-slate-600">
                                Mã VietQR: <strong className="text-slate-950">{enr.payment.transferCode}</strong>
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/thanh-toan/${enr.payment.transferCode}`}
                                  target="_blank"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 hover:border-emerald-500"
                                >
                                  <QrCode className="w-3.5 h-3.5 text-emerald-600" /> Mở trang QR
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleCopyPayLink(enr.payment!.transferCode)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" /> Copy Link QR
                                </button>
                                {enr.payment.status !== 'confirmed' ? (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleConfirmPayment(enr.payment!.transferCode)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Xác nhận đã nhận tiền
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
