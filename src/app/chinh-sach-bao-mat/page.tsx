import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';

export const metadata: Metadata = {
  title: 'Chính Sách Bảo Mật Dữ Liệu Cá Nhân',
  description:
    'Chính sách bảo mật và xử lý dữ liệu cá nhân tại ProCoaching tuân thủ Nghị định 13/2023/NĐ-CP.',
  alternates: {
    canonical: '/chinh-sach-bao-mat',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="py-14 md:py-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          TUÂN THỦ NGHỊ ĐỊNH 13/2023/NĐ-CP
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          Chính Sách Bảo Mật &amp; Xử Lý Dữ Liệu Cá Nhân
        </h1>

        <div className="space-y-5 text-sm text-slate-600 leading-relaxed">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1.5">
              1. Đơn vị thu thập và kiểm soát dữ liệu
            </h2>
            <p>
              Hệ thống <strong>{PT_PROFILE.brandName}</strong> do{' '}
              <strong>{PT_PROFILE.fullName}</strong> trực tiếp vận hành tại địa chỉ:{' '}
              {PT_PROFILE.address} (Số điện thoại / Zalo liên hệ: {PT_PROFILE.displayPhone}).
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1.5">
              2. Phạm vi dữ liệu thu thập
            </h2>
            <p>
              Khi bạn chủ động điền biểu mẫu đăng ký tư vấn trên website, hệ thống chỉ ghi nhận các
              thông tin bạn tự nguyện cung cấp gồm: Họ tên, Số điện thoại Zalo, nhóm đối tượng (Dân
              văn phòng / Sinh viên), gói tập quan tâm và các chỉ số tham khảo từ công cụ tính TDEE
              hoặc bài sàng lọc thói quen vận động (nếu bạn bấm đính kèm).
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1.5">
              3. Mục đích xử lý &amp; Cam kết không chia sẻ bên thứ ba
            </h2>
            <p>
              Dữ liệu chỉ được sử dụng duy nhất cho mục đích liên hệ trao đổi lịch tập và tư vấn
              chương trình huấn luyện 1:1 trực tiếp giữa {PT_PROFILE.fullName} và bạn.{' '}
              {PT_PROFILE.brandName} cam kết tuyệt đối không mua bán, trao đổi hay chia sẻ thông tin
              cá nhân của bạn cho bất kỳ bên thứ ba thương mại nào.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1.5">
              4. Tuyên bố miễn trừ y khoa
            </h2>
            <p>
              Mọi công cụ tính toán năng lượng (BMI, BMR, TDEE) và bài trắc nghiệm sàng lọc thói
              quen ngồi trên website chỉ mang tính chất <strong>tham khảo vận động thể chất</strong>
              , hoàn toàn không thay thế cho việc khám, chẩn đoán hay điều trị y khoa chuyên ngành.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1.5">
              5. Quyền của chủ thể dữ liệu
            </h2>
            <p>
              Bạn có toàn quyền yêu cầu xem lại, chỉnh sửa, rút lại sự đồng ý hoặc yêu cầu xóa vĩnh
              viễn thông tin liên hệ của mình bất kỳ lúc nào bằng cách nhắn trực tiếp qua Zalo{' '}
              <strong>{PT_PROFILE.displayPhone}</strong>. Yêu cầu sẽ được thực hiện trong vòng 24
              giờ.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-emerald-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay về Trang chủ {PT_PROFILE.brandName}
          </Link>
        </div>
      </div>
    </section>
  );
}
