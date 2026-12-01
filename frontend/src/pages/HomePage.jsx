import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import RoomCard from '../components/RoomCard';
import api from '../api/client';
import {
  Sparkles,
  ShieldCheck,
  Award,
  Waves,
  Utensils,
  Coffee,
  HeartHandshake,
  Star,
  ArrowRight,
  Wifi,
  Clock,
  Compass,
} from 'lucide-react';

export default function HomePage() {
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRooms() {
      try {
        const res = await api.get('/rooms/types');
        setFeaturedRooms(res.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchRooms();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[580px] lg:min-h-[660px] flex items-center justify-center text-white overflow-hidden">
        {/* Background image & gradient overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=85"
            alt="THE LIEMS Luxury Hotel"
            className="w-full h-full object-cover scale-105 animate-pulse duration-[10000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C] via-[#0B192C]/65 to-black/40" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-6 pt-12 pb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#C5A880]/40 text-[#C5A880] text-xs font-semibold uppercase tracking-widest animate-in fade-in slide-in-from-bottom-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kỳ Nghỉ Thượng Lưu Đích Thực Tại 331 Quốc Lộ 1A, Phường An Phú Đông, TP.HCM</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#FAF9F6] leading-[1.15]">
            Đẳng Cấp Nghỉ Dưỡng <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C5A880] via-[#E5D9C5] to-[#C5A880]">
              THE LIEMS Hotel & Resort
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            Hòa mình vào không gian kiến trúc đương đại sang trọng, tận hưởng tầm nhìn toàn cảnh biển trời và dịch vụ hiếu khách 5 sao tận tâm chuẩn mực quốc tế.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/rooms"
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#C5A880] to-[#B39366] hover:from-[#d6ba94] hover:to-[#C5A880] text-slate-950 font-bold text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all flex items-center gap-2"
            >
              <span>Khám Phá Các Loại Phòng</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/offers"
              className="px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-medium text-xs uppercase tracking-widest border border-white/20 transition-all"
            >
              Xem Ưu Đãi Mùa Hè
            </Link>
          </div>
        </div>
      </section>

      {/* Floating Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SearchBar />
      </section>

      {/* Core Advantages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center mb-4">
              <Compass className="w-6 h-6 stroke-[2]" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Vị Trí Đắc Địa</h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Tọa lạc tại 331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM, kết nối giao thông thuận tiện và chỉ 20 phút tới sân bay Tân Sơn Nhất.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center mb-4">
              <Waves className="w-6 h-6 stroke-[2]" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Hồ Bơi Vô Cực Rooftop</h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Bể bơi tràn bờ trên tầng thượng với góc nhìn ôm trọn toàn cảnh thành phố lung linh về đêm.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center mb-4">
              <Utensils className="w-6 h-6 stroke-[2]" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Ẩm Thực Đỉnh Cao</h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Nhà hàng hải sản tươi sống và tiệc buffet Á - Âu hảo hạng được chế biến bởi các bếp trưởng danh tiếng.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 stroke-[2]" />
            </div>
            <h4 className="font-serif font-bold text-base text-slate-900">Chính Sách Linh Hoạt</h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Miễn phí hủy phòng trước 48 giờ, hỗ trợ nhận phòng sớm / trả phòng muộn linh hoạt và thanh toán đa dạng.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Room Types */}
      <section className="bg-slate-100/70 py-20 border-y border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block mb-2">
                Không gian lưu trú sang trọng
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
                Các Hạng Phòng Nổi Bật
              </h2>
            </div>
            <Link
              to="/rooms"
              className="text-xs font-semibold text-[#1E3E62] hover:text-[#C5A880] flex items-center gap-1.5 transition-colors group"
            >
              <span>Xem tất cả loại phòng & chính sách giá</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-white animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Hotel Atmosphere Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
              Trải nghiệm độc bản
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              Từng Giây Phút Lưu Trú Đều Là Bản Giao Hưởng Hoàn Hảo
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tại THE LIEMS, chúng tôi không chỉ cung cấp một chốn nghỉ ngơi tiện nghi mà còn kiến tạo một không gian cảm xúc. Từ hương trà thảo mộc đón khách khi vừa bước vào sảnh, đến chiếc giường nệm êm ái chuẩn hoàng gia nâng niu từng giấc ngủ của bạn.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  ✓
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Quản gia riêng phục vụ 24/7</h4>
                  <p className="text-xs text-slate-500">Chu đáo chăm sóc từng yêu cầu ăn uống, đặt tour hay đưa đón sân bay.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  ✓
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Spa & Xông hơi thảo dược</h4>
                  <p className="text-xs text-slate-500">Liệu trình thải độc cổ truyền giúp phục hồi năng lượng thể chất và tinh thần.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  ✓
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Hệ thống phòng cách âm tuyệt đối</h4>
                  <p className="text-xs text-slate-500">Cửa kính Low-E 3 lớp tiêu âm đảm bảo sự yên tĩnh tuyệt đối cho kỳ nghỉ.</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-[#1E3E62] hover:text-[#C5A880] transition-colors"
              >
                <span>Tìm hiểu câu chuyện THE LIEMS</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80"
              alt="Hotel pool"
              className="rounded-2xl shadow-lg object-cover w-full h-64 md:h-80"
            />
            <img
              src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80"
              alt="Spa treatment"
              className="rounded-2xl shadow-lg object-cover w-full h-64 md:h-80 translate-y-8"
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#0B192C] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
              Đánh giá từ khách hàng
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Kỳ Nghỉ Đáng Nhớ Cùng THE LIEMS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center gap-1 text-[#C5A880]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "Gia đình mình đã có 4 ngày nghỉ tuyệt vời tại căn Villa. Phòng ốc cực kỳ sạch sẽ, các bạn lễ tân ca sáng hỗ trợ rất nhiệt tình, buffet sáng thì tươi ngon vô cùng."
              </p>
              <div className="pt-2 border-t border-slate-800">
                <p className="text-sm font-semibold text-white">Chị Hoàng Yến</p>
                <p className="text-[11px] text-slate-500">Khách du lịch Hà Nội (Tháng 10/2026)</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center gap-1 text-[#C5A880]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "View phòng Deluxe nhìn thẳng ra phố biển cực đẹp về đêm. Quy trình check-in rất nhanh chóng, tra cứu mã đặt phòng trên web dễ dàng. Chắc chắn sẽ quay lại!"
              </p>
              <div className="pt-2 border-t border-slate-800">
                <p className="text-sm font-semibold text-white">Anh Minh Tuấn</p>
                <p className="text-[11px] text-slate-500">Chuyến công tác TP.HCM (Tháng 11/2026)</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center gap-1 text-[#C5A880]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "Dịch vụ đưa đón sân bay rất đúng giờ, xe mới sạch sẽ. Tiện ích spa rất thư giãn sau những ngày bận rộn. Một khách sạn xứng đáng điểm 10."
              </p>
              <div className="pt-2 border-t border-slate-800">
                <p className="text-sm font-semibold text-white">Bác Trần Đình Trọng</p>
                <p className="text-[11px] text-slate-500">Nghỉ dưỡng gia đình (Tháng 11/2026)</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
