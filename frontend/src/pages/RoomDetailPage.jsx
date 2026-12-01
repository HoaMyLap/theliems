import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import {
  Users,
  Bed,
  Maximize2,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Info,
} from 'lucide-react';

export default function RoomDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  // Booking parameters
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next2Days = new Date();
  next2Days.setDate(next2Days.getDate() + 3);
  const formatDate = (d) => d.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || formatDate(tomorrow));
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || formatDate(next2Days));
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function fetchDetail() {
      try {
        const res = await api.get(`/rooms/types/${id}`);
        setRoom(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
        <div className="w-12 h-12 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF9F6] p-4 text-center">
        <h2 className="font-serif text-2xl font-bold text-slate-800">Không tìm thấy phòng này</h2>
        <button
          onClick={() => navigate('/rooms')}
          className="mt-4 px-6 py-2.5 rounded-full bg-[#0B192C] text-white text-xs font-semibold"
        >
          Trở về danh sách phòng
        </button>
      </div>
    );
  }

  const images = Array.isArray(room.images) ? room.images : [];
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const nights = Math.max(1, Math.ceil(Math.abs(outDate - inDate) / (1000 * 60 * 60 * 24)));
  const roomPriceSubtotal = room.basePrice * quantity * nights;
  const vatAmount = Math.round(roomPriceSubtotal * 0.08); // Thuế VAT 8%
  const totalEstimatedPrice = roomPriceSubtotal + vatAmount;

  const handleProceedToBooking = () => {
    navigate(`/checkout?roomTypeId=${room.id}&checkIn=${checkIn}&checkOut=${checkOut}&quantity=${quantity}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Breadcrumb */}
      <div className="bg-[#0B192C] text-white py-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 text-xs text-slate-400">
          <span className="cursor-pointer hover:text-white" onClick={() => navigate('/')}>Trang chủ</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="cursor-pointer hover:text-white" onClick={() => navigate('/rooms')}>Phòng & Giá</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#C5A880] font-medium truncate">{room.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Gallery Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 aspect-[16/10] rounded-2xl overflow-hidden shadow-lg bg-slate-900">
            <img
              src={images[selectedImage] || images[0]}
              alt={room.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            {images.slice(0, 3).map((img, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`aspect-[16/9] rounded-xl overflow-hidden cursor-pointer border-2 transition-all shadow-sm ${
                  selectedImage === idx ? 'border-[#C5A880] scale-95' : 'border-transparent hover:opacity-80'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Room Header & Details */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          {/* Main Info (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-10">
            <div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C5A880]/20 text-[#C5A880] border border-[#C5A880]/30">
                  Hạng phòng cao cấp
                </span>
                <span className="text-xs text-slate-500">• 331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
                {room.name}
              </h1>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-3 gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm text-center">
              <div className="p-3">
                <Users className="w-6 h-6 text-[#C5A880] mx-auto mb-1.5" />
                <span className="text-[11px] text-slate-400 uppercase font-semibold block">Sức chứa</span>
                <span className="font-bold text-slate-800 text-sm">{room.capacityAdults} Người lớn {room.capacityChildren ? `+ ${room.capacityChildren} Trẻ` : ''}</span>
              </div>
              <div className="p-3 border-x border-slate-100">
                <Maximize2 className="w-6 h-6 text-[#C5A880] mx-auto mb-1.5" />
                <span className="text-[11px] text-slate-400 uppercase font-semibold block">Diện tích</span>
                <span className="font-bold text-slate-800 text-sm">{room.roomSize} m²</span>
              </div>
              <div className="p-3">
                <Bed className="w-6 h-6 text-[#C5A880] mx-auto mb-1.5" />
                <span className="text-[11px] text-slate-400 uppercase font-semibold block">Kiểu giường</span>
                <span className="font-bold text-slate-800 text-xs sm:text-sm truncate block">{room.bedType}</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="font-serif text-xl font-bold text-slate-900">Mô tả loại phòng</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {room.description}
              </p>
            </div>

            {/* Amenities Grid */}
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900">Tiện nghi & Dịch vụ trong phòng</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.amenities?.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-medium text-slate-700">{a.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Policies */}
            <div className="p-6 rounded-2xl bg-slate-100/80 border border-slate-200 space-y-4 text-xs text-slate-700">
              <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
                <Info className="w-4 h-4 text-[#C5A880]" />
                <span>Chính sách nhận / trả phòng & Hủy phòng</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Giờ giấc tiêu chuẩn:</span>
                  </p>
                  <p>• Nhận phòng (Check-in): từ 14:00</p>
                  <p>• Trả phòng (Check-out): trước 12:00 trưa</p>
                  <p>• Nhận sớm/trả muộn tùy thuộc vào tình trạng phòng thực tế.</p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>Chính sách hủy:</span>
                  </p>
                  <p className="text-emerald-700 font-semibold">• Miễn phí hủy trước 48 giờ so với ngày check-in.</p>
                  <p className="text-slate-500">• Hủy trong vòng 48 giờ: Tính phí 1 đêm đầu tiên hoặc 50% tiền cọc.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Booking Sidebar (Right 1 col) */}
          <div className="lg:col-span-1 sticky top-28">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xl space-y-6">
              <div>
                <span className="text-xs text-slate-400">Giá phòng</span>
                <div className="font-serif text-3xl font-bold text-[#1E3E62]">
                  {room.basePrice.toLocaleString('vi-VN')} đ
                  <span className="text-xs font-normal text-slate-500"> / đêm</span>
                </div>
              </div>

              {/* Date pickers */}
              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Ngày nhận phòng</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Ngày trả phòng</label>
                  <input
                    type="date"
                    min={checkIn}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Số lượng phòng</label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n} Phòng</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price Calculation */}
              <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Thời gian lưu trú:</span>
                  <span className="font-semibold text-slate-800">{nights} đêm</span>
                </div>
                <div className="flex justify-between">
                  <span>Tiền phòng:</span>
                  <span>{roomPriceSubtotal.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Thuế VAT (8%):</span>
                  <span className="font-semibold text-slate-800">+{vatAmount.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Tổng tiền (gồm 8% VAT):</span>
                  <span className="text-[#1E3E62]">{totalEstimatedPrice.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              {/* Book Button */}
              <button
                onClick={handleProceedToBooking}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0B192C] to-[#1E3E62] hover:from-[#1E3E62] hover:to-[#0B192C] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
              >
                <span>Tiếp tục đặt phòng</span>
                <ArrowRight className="w-4 h-4 text-[#C5A880]" />
              </button>

              <p className="text-[10px] text-center text-slate-400">
                Chưa trừ tiền ngay • Xác nhận mã tức thì • Hủy miễn phí trước 48h
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
