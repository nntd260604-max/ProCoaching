'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, UserCheck } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';

export default function ClientLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/client/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Đăng nhập thất bại.');
        setLoading(false);
        return;
      }
      router.push('/hoc-vien');
      router.refresh();
    } catch {
      setErrorMsg('Lỗi kết nối máy chủ.');
      setLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 min-h-[75vh] flex items-center">
      <div className="max-w-md mx-auto w-full bg-white rounded-[2rem] border border-slate-200 p-7 sm:p-9 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-950">Cổng Học Viên {PT_PROFILE.brandName}</h1>
            <p className="text-xs text-slate-500">Xem lịch tập, số buổi còn lại, giáo án &amp; biểu đồ tiến độ</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cli-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
              Số điện thoại đăng ký tập
            </label>
            <input
              id="cli-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              placeholder="VD: 0962708054"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-mono font-semibold"
            />
          </div>

          <div>
            <label htmlFor="cli-pin" className="block text-xs font-bold text-slate-700 mb-1.5">
              Mã truy cập 6 số (do {PT_PROFILE.shortName} cấp)
            </label>
            <input
              id="cli-pin"
              type="password"
              inputMode="numeric"
              required
              placeholder="Nhập 6 chữ số..."
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-mono tracking-widest"
            />
          </div>

          {errorMsg ? (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            Vào Cổng Học Viên
          </button>
        </form>
      </div>
    </section>
  );
}
