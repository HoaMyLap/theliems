import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Tag, ArrowRight, ShieldCheck } from 'lucide-react';

export default function OffersPage() {
  const offers = [
    {
      title: 'Kỳ Nghỉ Trăng Mật Hoàng Gia (Honeymoon Bliss)',
      tag: 'Gói Cặp Đôi',
      discount: 'Giảm 25%',
      desc: 'Bao gồm 3 ngày 2 đêm tại Executive Ocean Suite, setup hoa hồng & nến lãng mạn, 1 bữa tối hải sản kèm rượu vang tại hồ bơi rooftop và 2 suất massage thư giãn.',
      validUntil: 'Hết hạn: 31/12/2026',
      img: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: 'Nghỉ Dưỡng Gia Đình Hạnh Phúc (Family Summer Escape)',
      tag: 'Gói Gia Đình',
      discount: 'Miễn phí Trẻ Em',
      desc: 'Áp dụng cho căn President Family Villa. Miễn phí bữa sáng cho 2 trẻ em dưới 12 tuổi, tặng vé trải nghiệm du thuyền ngắm hoàng hôn và xe đưa đón sân bay 2 chiều.',
      validUntil: 'Hết hạn: 30/11/2026',
      img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: 'Ưu Đãi Đặt Sớm 14 Ngày (Early Bird Booking)',
      tag: 'Tiết Kiệm 20%',
      discount: 'Giảm 20%',
      desc: 'Lên kế hoạch du lịch thông minh, đặt phòng trước 14 ngày so với ngày nhận phòng để nhận ngay mức giá ưu đãi tốt nhất trên tất cả các hạng phòng.',
      validUntil: 'Áp dụng quanh năm',
      img: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0B192C] text-white py-14 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-3">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Đặc quyền dành riêng cho bạn
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Chương Trình Ưu Đãi & Khuyến Mãi
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-light max-w-md mx-auto">
            Khám phá các gói combo nghỉ dưỡng cao cấp với mức giá ưu đãi nhất tại THE LIEMS Hotel.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-12 space-y-8">
        {offers.map((offer, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all grid grid-cols-1 md:grid-cols-3"
          >
            <div className="relative aspect-[16/10] md:aspect-auto">
              <img src={offer.img} alt={offer.title} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3 bg-[#0B192C]/90 text-[#C5A880] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
                {offer.tag}
              </div>
            </div>

            <div className="p-6 md:col-span-2 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-700 font-bold text-xs bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {offer.discount}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{offer.validUntil}</span>
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-slate-900">{offer.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{offer.desc}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-[#C5A880]" />
                  <span>Cam kết giá tốt nhất khi đặt trực tiếp</span>
                </div>
                <Link
                  to="/rooms"
                  className="px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-xs flex items-center gap-2 transition-all shadow-sm"
                >
                  <span>Đặt gói này</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A880]" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
