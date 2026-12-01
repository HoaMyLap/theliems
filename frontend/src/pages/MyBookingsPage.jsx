import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import ReceiptModal from '../components/ReceiptModal';
import { Calendar, Printer, ShieldAlert, AlertCircle, ArrowRight } from 'lucide-react';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchMyBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my-bookings');
      setBookings(res.data.data || []);
    } catch (err) {
      setError(err.message || 'Không thể tải lịch sử đặt phòng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">Chờ xác nhận</span>;
      case 'CONFIRMED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">Đã xác nhận</span>;
      case 'CHECKED_IN':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">Đang ở khách sạn</span>;
      case 'CHECKED_OUT':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">Đã hoàn tất trả phòng</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800">Đã hủy</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0B192C] text-white py-12 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-2">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Tài khoản thành viên
          </span>
          <h1 className="font-serif text-3xl font-bold">Lịch Sử Các Lần Đặt Phòng</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-10">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs mb-6 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-40 rounded-2xl bg-white animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-4">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-slate-800">Bạn chưa có đơn đặt phòng nào</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Hãy chọn cho mình một kỳ nghỉ tuyệt vời cùng gia đình tại THE LIEMS Hotel ngay hôm nay.
            </p>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0B192C] text-white text-xs font-semibold hover:bg-[#1E3E62] transition-colors"
            >
              <span>Xem phòng & giá</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-slate-900">{b.bookingCode}</span>
                    <span className="text-[11px] text-slate-400">
                      Đặt lúc: {new Date(b.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(b.status)}
                    <button
                      onClick={() => setSelectedBooking(b)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Xem Phiếu</span>
                    </button>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  <div>
                    <span className="font-semibold text-slate-400 uppercase text-[10px] block mb-1">
                      Chi tiết phòng
                    </span>
                    {b.items?.map((item) => (
                      <div key={item.id} className="mt-1">
                        <p className="font-bold text-sm text-slate-900">{item.roomType?.name}</p>
                        <p className="text-slate-500">
                          {item.quantity} phòng • {item.nights} đêm
                        </p>
                        {item.room && (
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                            Số phòng: {item.room.roomNumber}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400 uppercase text-[10px] block mb-1">
                      Lịch lưu trú
                    </span>
                    <p className="text-slate-700">
                      Nhận: <strong>{new Date(b.checkInDate).toLocaleDateString('vi-VN')}</strong> (14:00)
                    </p>
                    <p className="text-slate-700">
                      Trả: <strong>{new Date(b.checkOutDate).toLocaleDateString('vi-VN')}</strong> (12:00)
                    </p>
                    <p className="text-slate-500 mt-1">
                      Khách: {b.adults} Lớn {b.children ? `, ${b.children} Trẻ em` : ''}
                    </p>
                  </div>

                  <div className="md:text-right">
                    <span className="font-semibold text-slate-400 uppercase text-[10px] block mb-1">
                      Tổng số tiền
                    </span>
                    <span className="font-serif text-xl font-bold text-[#1E3E62] block">
                      {b.finalAmount.toLocaleString('vi-VN')} đ
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Thanh toán: <strong className={b.paymentStatus === 'PAID' ? 'text-emerald-700' : 'text-amber-700'}>
                        {b.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Thanh toán tại quầy'}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedBooking && (
        <ReceiptModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}
