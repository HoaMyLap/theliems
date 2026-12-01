import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import ReceiptModal from '../components/ReceiptModal';
import {
  Search,
  CheckCircle,
  Clock,
  Building2,
  Calendar,
  AlertCircle,
  Printer,
  XCircle,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export default function BookingLookupPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [contact, setContact] = useState(searchParams.get('contact') || '');

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // Cancellation modal
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState(null);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!code || !contact) {
      setError('Vui lòng nhập cả Mã đặt phòng và Email hoặc Số điện thoại.');
      return;
    }

    setLoading(true);
    setError(null);
    setCancelSuccessMsg(null);
    try {
      const res = await api.get(`/bookings/lookup?code=${code}&contact=${contact}`);
      setBooking(res.data.data);
      setSearchParams({ code, contact });
    } catch (err) {
      setBooking(null);
      setError(err.message || 'Không tìm thấy đơn đặt phòng phù hợp.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code && contact) {
      handleSearch();
    }
  }, []);

  const handleCancelBooking = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      const res = await api.put(`/bookings/${booking.id}/cancel`, { reason: cancelReason });
      setCancelSuccessMsg(res.data.message);
      setShowCancelModal(false);
      // Reload booking
      const refreshed = await api.get(`/bookings/lookup?code=${code}&contact=${contact}`);
      setBooking(refreshed.data.data);
    } catch (err) {
      setError(err.message || 'Không thể hủy đơn đặt phòng.');
    } finally {
      setCancelling(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">Chờ xác nhận</span>;
      case 'CONFIRMED':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Đã xác nhận phòng</span>;
      case 'CHECKED_IN':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Đang lưu trú tại khách sạn</span>;
      case 'CHECKED_OUT':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">Đã hoàn tất trả phòng</span>;
      case 'CANCELLED':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">Đã hủy</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0B192C] text-white py-12 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-3">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Dịch vụ khách hàng
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Tra Cứu Thông Tin Đặt Phòng
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-light max-w-md mx-auto">
            Xem lại lịch trình, phiếu xác nhận điện tử và quản lý đơn đặt phòng của bạn tại THE LIEMS Hotel.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-8 space-y-8">
        {/* Search Box */}
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-md space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Mã đặt phòng (Ví dụ: TL-XXXXXX) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="TL-XXXXXX"
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold text-slate-900 uppercase focus:outline-none focus:border-[#C5A880]"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Email hoặc Số điện thoại người đặt <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Nhập email hoặc SĐT lúc đặt phòng"
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-xs flex items-center gap-2 transition-all shadow-sm"
            >
              <Search className="w-4 h-4 text-[#C5A880]" />
              <span>{loading ? 'Đang tra cứu...' : 'Tìm Đơn Đặt Phòng'}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {cancelSuccessMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{cancelSuccessMsg}</span>
          </div>
        )}

        {/* Booking Result Card */}
        {booking && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden animate-in fade-in duration-300">
            {/* Status bar */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">MÃ ĐƠN HÀNG</span>
                <span className="font-mono text-lg font-bold text-slate-900">{booking.bookingCode}</span>
              </div>
              <div className="flex items-center gap-3">
                {getStatusBadge(booking.status)}
                <button
                  onClick={() => setShowReceipt(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Xem & In Phiếu Xác Nhận</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Stay & Guest summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Khách hàng:</span>
                  <span className="font-bold text-slate-900 text-sm">{booking.customerName}</span>
                  <span className="text-slate-500 block">{booking.customerPhone}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Lịch lưu trú:</span>
                  <span className="font-semibold text-slate-800">
                    {new Date(booking.checkInDate).toLocaleDateString('vi-VN')} → {new Date(booking.checkOutDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Tổng thanh toán:</span>
                  <span className="font-bold text-base text-[#1E3E62] block">
                    {booking.finalAmount.toLocaleString('vi-VN')} đ
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Trạng thái: <strong>{booking.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Thanh toán tại quầy'}</strong>
                  </span>
                </div>
              </div>

              {/* Booked room items */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phòng đã đặt</h4>
                <div className="space-y-3">
                  {booking.items?.map((item) => (
                    <div key={item.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <h5 className="font-bold text-sm text-slate-900">{item.roomType?.name}</h5>
                        <p className="text-slate-500 mt-0.5">
                          Số lượng: {item.quantity} phòng • {item.nights} đêm
                        </p>
                        {item.room && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                            Đã gán phòng: {item.room.roomNumber} (Tầng {item.room.floor})
                          </span>
                        )}
                      </div>
                      <div className="text-right font-bold text-slate-900 text-sm">
                        {(item.unitPrice * item.quantity * item.nights).toLocaleString('vi-VN')} đ
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cancellation Option */}
              {booking.status !== 'CANCELLED' && booking.status !== 'CHECKED_IN' && booking.status !== 'CHECKED_OUT' && (
                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 flex items-center justify-between gap-4 text-xs">
                  <div className="space-y-0.5 text-amber-900">
                    <p className="font-semibold flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      <span>Bạn có muốn hủy đơn đặt phòng này không?</span>
                    </p>
                    <p className="text-slate-600">
                      Miễn phí hủy nếu cách ngày nhận phòng trên 48 giờ.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shrink-0"
                  >
                    Hủy phòng
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="font-serif text-lg font-bold text-slate-900">Xác nhận hủy đặt phòng</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn có chắc chắn muốn hủy đơn <strong>{booking?.bookingCode}</strong> không? Sau khi hủy, phòng sẽ được giải phóng cho khách khác.
            </p>
            <div className="text-xs">
              <label className="font-semibold text-slate-700 block mb-1">Lý do hủy (tùy chọn):</label>
              <textarea
                rows={2}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Thay đổi lịch trình, việc đột xuất..."
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Giữ đơn phòng
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-50"
              >
                {cancelling ? 'Đang hủy...' : 'Đồng ý hủy'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Electronic Voucher Receipt Modal */}
      {showReceipt && booking && (
        <ReceiptModal
          booking={booking}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
}
