import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MessageCircle, QrCode, ShieldCheck } from 'lucide-react';
import { getPublicPaymentByCode } from '@/db/operations-repository';
import { buildVietQrImageUrl, getVietQrConfig } from '@/lib/vietqr';
import { PT_PROFILE } from '@/data/pt-profile';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Thanh Toán Học Phí VietQR',
  robots: { index: false, follow: false },
};

export default async function VietQrPaymentPage(context: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await context.params;
  let decodedCode = code || '';
  try {
    decodedCode = decodeURIComponent(decodedCode);
  } catch {
    // Bỏ qua nếu URL chứa chuỗi phần trăm lỗi mã hóa
  }
  const cleanCode = decodedCode.toUpperCase().trim();
  const lookup = await getPublicPaymentByCode(cleanCode);

  if (!lookup.found || !lookup.data) {
    return (
      <section className="py-20 px-4 sm:px-6 text-center max-w-md mx-auto space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-950">Không tìm thấy mã thanh toán</h1>
        <p className="text-sm text-slate-600">
          Mã giao dịch <code className="font-mono font-bold">{cleanCode}</code> không tồn tại hoặc
          chưa được tạo. Vui lòng nhắn trực tiếp Zalo {PT_PROFILE.displayPhone} để được hỗ trợ.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Về trang chủ ProCoaching
        </Link>
      </section>
    );
  }

  const pay = lookup.data;
  const qrCfg = getVietQrConfig();
  const qrImageUrl = buildVietQrImageUrl({
    amountVnd: pay.amountVnd,
    transferCode: pay.transferCode,
  });

  return (
    <section className="py-12 md:py-16 px-4 sm:px-6">
      <div className="max-w-lg mx-auto bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 text-emerald-400 text-xs font-bold">
            <QrCode className="w-3.5 h-3.5" /> PROCOACHING VIETQR
          </span>
          {pay.status === 'confirmed' ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã thanh toán
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              Chờ chuyển khoản
            </span>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">{pay.packageName}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Học viên: <strong>{pay.clientFirstName}</strong> • {pay.scheduleSummary}
          </p>
        </div>

        {pay.status === 'confirmed' ? (
          <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5">
            <div className="font-extrabold text-base flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Gói tập của bạn đã được kích hoạt!
            </div>
            <p className="text-xs text-emerald-800">
              Cảm ơn bạn đã tin tưởng đồng hành cùng {PT_PROFILE.fullName}. Hẹn gặp bạn tại{' '}
              {PT_PROFILE.address}!
            </p>
          </div>
        ) : (
          <>
            {qrImageUrl ? (
              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrImageUrl}
                  alt={`Mã VietQR thanh toán ${pay.transferCode}`}
                  className="w-64 h-auto rounded-2xl shadow-sm"
                />
                <p className="text-[11px] text-slate-500 mt-3 text-center">
                  Mở ứng dụng Ngân hàng bất kỳ và quét mã — số tiền &amp; nội dung chuyển khoản sẽ tự động điền chính xác.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Chủ tài khoản chưa điền thông số `VIETQR_BANK_BIN` &amp; `VIETQR_ACCOUNT_NO` trên
                Vercel. Vui lòng nhắn Zalo <strong>{PT_PROFILE.displayPhone}</strong> để nhận số tài
                khoản trực tiếp.
              </div>
            )}

            <div className="rounded-2xl bg-slate-950 text-white p-5 space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Số tiền cần chuyển</span>
                <span className="font-mono font-extrabold text-emerald-400 text-base">
                  {pay.amountVnd.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Nội dung bắt buộc</span>
                <span className="font-mono font-extrabold text-white">{pay.transferCode}</span>
              </div>
              {qrCfg.configured ? (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Ngân hàng</span>
                    <span className="font-semibold">{qrCfg.bankName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Số tài khoản</span>
                    <span className="font-mono font-bold">{qrCfg.accountNo}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Chủ tài khoản</span>
                    <span className="font-bold">{qrCfg.accountName}</span>
                  </div>
                </>
              ) : null}
            </div>
          </>
        )}

        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Tự động xác nhận khi tiền về
          </span>
          <a
            href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Hỗ trợ Zalo
          </a>
        </div>
      </div>
    </section>
  );
}
