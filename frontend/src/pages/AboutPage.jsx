import React from 'react';
import { Building2, Award, Heart, ShieldCheck, Sparkles, MapPin, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header Banner */}
      <div className="relative py-20 bg-[#0B192C] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80"
            alt="THE LIEMS"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-3">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Câu chuyện thương hiệu
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Về Khách Sạn THE LIEMS
          </h1>
          <p className="text-sm text-slate-300 font-light max-w-xl mx-auto">
            Hành trình kiến tạo không gian nghỉ dưỡng đỉnh cao kết nối trọn vẹn vẻ đẹp kiến trúc hiện đại và không gian xanh thoáng mát tại TP.HCM.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-12 space-y-16">
        {/* Intro Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
              Sứ mệnh của chúng tôi
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
              Nơi Mỗi Vị Khách Đều Là Một Thượng Khách
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tọa lạc tại <strong>331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM</strong>, <strong>THE LIEMS Hotel & Resort</strong> kết hợp tinh tế giữa phong cách kiến trúc tối giản hiện đại và lòng hiếu khách nồng hậu đặc trưng của người Việt Nam.
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chúng tôi cam kết mang lại sự an tâm tuyệt đối với quy trình vận hành minh bạch, khả năng phòng ốc luôn sẵn sàng và đội ngũ nhân sự tận tâm hỗ trợ 24/7.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-xl aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80"
              alt="Lobby THE LIEMS"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Core Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Chuẩn Mực 5 Sao</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Nội thất gỗ sồi cao cấp, đệm lò xo túi độc lập, thiết bị vệ sinh nhập khẩu và hệ thống lọc nước sạch chuẩn quốc tế.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center font-bold">
              <Heart className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Phục Vụ Tận Tâm</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Mỗi nhu cầu dù nhỏ nhất từ gối phụ, đồ ăn đêm hay hướng dẫn tour bản địa đều được đội ngũ chăm chút chu đáo.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Minh Bạch & An Toàn</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Chính sách giá công khai không phụ phí ẩn, miễn phí hủy trước 48h và bảo mật tuyệt đối thông tin khách hàng.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
