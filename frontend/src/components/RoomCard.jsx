import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Bed, Maximize2, ArrowRight, Calendar, X, AlertCircle } from 'lucide-react';

export default function RoomCard({ room, searchParams = {} }) {
  const navigate = useNavigate();
  const images = Array.isArray(room.images) ? room.images : [];
  const thumbnail = images[0] || 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';

  // Check if dates are already chosen by the user in SearchBar
  const hasUserChosenDates = Boolean(searchParams.checkIn && searchParams.checkOut);

  // Modal state when user hasn't selected dates yet
  const [showDateModal, setShowDateModal] = useState(false);

  // Helper date strings
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const next2Days = new Date(); next2Days.setDate(next2Days.getDate() + 3);
  const formatDate = (d) => d.toISOString().split('T')[0];

  const [modalCheckIn, setModalCheckIn] = useState(searchParams.checkIn || formatDate(tomorrow));
  const [modalCheckOut, setModalCheckOut] = useState(searchParams.checkOut || formatDate(next2Days));
  const [dateError, setDateError] = useState(null);

  const detailUrl = `/rooms/${room.id}${hasUserChosenDates ? `?checkIn=${searchParams.checkIn}&checkOut=${searchParams.checkOut}` : ''}`;

  const handleBookClick = (e) => {
    e.preventDefault();
    if (hasUserChosenDates) {
      // User has already picked dates from search, navigate straight to checkout
      navigate(`/checkout?roomTypeId=${room.id}&checkIn=${searchParams.checkIn}&checkOut=${searchParams.checkOut}&quantity=1`);
    } else {
      // Prompt user to select dates explicitly!
      setShowDateModal(true);
    }
  };

  const handleConfirmDates = (e) => {
    e.preventDefault();
    if (!modalCheckIn) {
      setDateError('Vui lòng chọn ngày nhận phòng.');
      return;
    }
    if (!modalCheckOut) {
      setDateError('Vui lòng chọn ngày trả phòng.');
      return;
    }
    if (new Date(modalCheckIn) >= new Date(modalCheckOut)) {
      setDateError('Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.');
      return;
    }

    setDateError(null);
    setShowDateModal(false);
    navigate(`/checkout?roomTypeId=${room.id}&checkIn=${modalCheckIn}&checkOut=${modalCheckOut}&quantity=1`);
  };

  return (
    <>
      <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
        {/* Image with badges */}
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
          <img
            src={thumbnail}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Available Badge */}
          {room.availableCount !== undefined && (
            <div className="absolute top-3 left-3">
              {room.availableCount > 0 ? (
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-600/90 text-white backdrop-blur-md shadow-sm">
                  Còn {room.availableCount} phòng trống
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-rose-600/90 text-white backdrop-blur-md shadow-sm">
                  Đã kín phòng ngày này
                </span>
              )}
            </div>
          )}

          {/* Price on image */}
          <div className="absolute bottom-3 right-3 text-right text-white">
            <span className="text-xs text-slate-200">Chỉ từ</span>
            <div className="font-serif text-xl font-bold text-[#C5A880]">
              {room.basePrice.toLocaleString('vi-VN')} đ
              <span className="text-xs font-normal text-slate-300"> / đêm</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-slate-900 group-hover:text-[#1E3E62] transition-colors">
                {room.name}
              </h3>
            </div>

            <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {room.description}
            </p>

            {/* Quick Specifications */}
            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5" title="Sức chứa">
                <Users className="w-3.5 h-3.5 text-[#C5A880]" />
                <span>{room.capacityAdults} Lớn {room.capacityChildren ? `+ ${room.capacityChildren} Trẻ` : ''}</span>
              </div>
              <div className="flex items-center gap-1.5" title="Diện tích">
                <Maximize2 className="w-3.5 h-3.5 text-[#C5A880]" />
                <span>{room.roomSize} m²</span>
              </div>
              <div className="flex items-center gap-1.5 truncate" title={room.bedType}>
                <Bed className="w-3.5 h-3.5 text-[#C5A880] shrink-0" />
                <span className="truncate">{room.bedType}</span>
              </div>
            </div>

            {/* Amenities tags */}
            {room.amenities && room.amenities.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {room.amenities.slice(0, 3).map((a) => (
                  <span
                    key={a.id}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] text-slate-600 font-medium"
                  >
                    ✓ {a.name}
                  </span>
                ))}
                {room.amenities.length > 3 && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] text-slate-500 font-medium">
                    +{room.amenities.length - 3} tiện ích khác
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
            <Link
              to={detailUrl}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 hover:border-slate-800 text-slate-700 hover:text-slate-900 font-medium text-xs text-center transition-colors"
            >
              Chi tiết phòng
            </Link>
            <button
              onClick={handleBookClick}
              disabled={room.availableCount === 0}
              className={`flex-1 py-2.5 px-4 rounded-xl font-semibold text-xs text-center transition-all flex items-center justify-center gap-1 ${
                room.availableCount === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-[#0B192C] hover:bg-[#1E3E62] text-white shadow-sm hover:shadow-md'
              }`}
            >
              <span>Đặt phòng</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
            </button>
          </div>
        </div>
      </div>

      {/* Date Requirement Modal */}
      {showDateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#C5A880]" />
                <h3 className="font-serif font-bold text-base text-slate-900">
                  Chọn Ngày Nhận & Trả Phòng
                </h3>
              </div>
              <button
                onClick={() => setShowDateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Bạn đang chọn đặt phòng <strong>{room.name}</strong>. Vui lòng chọn ngày lưu trú để hệ thống kiểm tra tình trạng phòng trống và áp dụng giá ưu đãi.
            </p>

            {dateError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{dateError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmDates} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Ngày nhận phòng (Check-in) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={modalCheckIn}
                  onChange={(e) => setModalCheckIn(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Ngày trả phòng (Check-out) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={modalCheckIn || todayStr}
                  value={modalCheckOut}
                  onChange={(e) => setModalCheckOut(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDateModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold flex items-center gap-2 shadow-sm"
                >
                  <span>Tiếp tục đặt phòng</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A880]" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
