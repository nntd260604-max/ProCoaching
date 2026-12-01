'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, Lock, ShieldAlert } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';

interface AdminLoginFormProps {
  isConfigured: boolean;
  requiresEmail: boolean;
}

export function AdminLoginForm({ isConfigured, requiresEmail }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Đăng nhập thất bại.');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setErrorMsg('Không thể kết nối máy chủ. Vui lòng thử lại.');
      setLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 min-h-[75vh] flex items-center">
      <div className="max-w-md mx-auto w-full bg-white rounded-[2rem] border border-slate-200 p-7 sm:p-9 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-950 text-emerald-400 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-950">
              {PT_PROFILE.brandName} Admin
            </h1>
            <p className="text-xs text-slate-500">Khu vực quản trị riêng của {PT_PROFILE.fullName}</p>
          </div>
        </div>

        {!isConfigured ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs leading-relaxed space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-amber-800">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              Chưa thiết lập mật khẩu Admin trên Vercel
            </div>
            <p>
              Vì lý do bảo mật, trang quản trị đang khóa cho tới khi bạn thêm biến{' '}
              <code className="font-mono font-bold bg-amber-100 px-1.5 py-0.5 rounded">
                ADMIN_PASSWORD
              </code>{' '}
              (và{' '}
              <code className="font-mono font-bold bg-amber-100 px-1.5 py-0.5 rounded">
                DATABASE_URL
              </code>
              ) trong <strong>Vercel → Settings → Environment Variables</strong> rồi Redeploy.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {requiresEmail ? (
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Email Quản Trị
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                placeholder="admin@procoaching.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm text-slate-900"
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              Mật khẩu quản trị
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Nhập mật khẩu Admin..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm text-slate-900"
            />
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
            >
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Đang xác thực...
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" /> Đăng Nhập Quản Trị
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
