import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import ReceiptModal from '../../components/ReceiptModal';
import {
  ConciergeBell,
  CheckCircle,
  PlusCircle,
  LogOut,
  AlertCircle,
  Sparkles,
  Plus,
  Minus,
  Trash2,
} from 'lucide-react';

export default function CheckInCheckOut() {
  const [activeTab, setActiveTab] = useState('CHECK_IN'); // CHECK_IN, SERVICES, CHECK_OUT
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  // Check-in state
  const [selectedBookingForCheckIn, setSelectedBookingForCheckIn] = useState(null);
  const [availableRoomsForItem, setAvailableRoomsForItem] = useState({});
  const [earlySurcharge, setEarlySurcharge] = useState(0);

  // Service state
  const [selectedBookingForService, setSelectedBookingForService] = useState(null);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [serviceQuantity, setServiceQuantity] = useState(1);

  // Check-out state
  const [selectedBookingForCheckOut, setSelectedBookingForCheckOut] = useState(null);
  const [lateSurcharge, setLateSurcharge] = useState(0);
  const [settleMethod, setSettleMethod] = useState('HOTEL_PAY');
  const [receiptBooking, setReceiptBooking] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bookingsRes, servicesRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/services'),
      ]);
      const freshBookings = bookingsRes.data.data || [];
      setBookings(freshBookings);
      setServices(servicesRes.data.data || []);

      // Đồng bộ lại các booking đang chọn để hiển thị số liệu mới nhất ngay lập tức
      setSelectedBookingForCheckIn((prev) =>
        prev ? freshBookings.find((b) => b.id === prev.id) || null : null
      );
      setSelectedBookingForService((prev) =>
        prev ? freshBookings.find((b) => b.id === prev.id && b.status === 'CHECKED_IN') || null : null
      );
      setSelectedBookingForCheckOut((prev) =>
        prev ? freshBookings.find((b) => b.id === prev.id && b.status === 'CHECKED_IN') || null : null
      );
    } catch (err) {
      setError(err.message || 'Lỗi tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter bookings by active tab
  const checkInList = bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'PENDING');
  const checkedInList = bookings.filter((b) => b.status === 'CHECKED_IN');

  // Load available rooms when selecting a booking for check-in
  const handleSelectBookingForCheckIn = async (b) => {
    setSelectedBookingForCheckIn(b);
    setMsg(null);
    setError(null);
    try {
      const roomsMap = {};
      for (const item of b.items) {
        const res = await api.get(`/bookings/items/${item.id}/available-rooms`);
        roomsMap[item.id] = res.data.data;
      }
      setAvailableRoomsForItem(roomsMap);
    } catch (err) {
      setError('Lỗi khi tìm phòng trống.');
    }
  };

  const handleAssignRoom = async (itemId, roomId) => {
    setMsg(null);
    setError(null);
    try {
      await api.put(`/bookings/items/${itemId}/assign-room`, { roomId });
      setMsg('Đã gán phòng thành công!');
      fetchData();
    } catch (err) {
      setError(err.message || 'Không thể gán phòng.');
    }
  };

  const handleConfirmCheckIn = async () => {
    if (!selectedBookingForCheckIn) return;
    setMsg(null);
    setError(null);
    try {
      await api.put(`/bookings/${selectedBookingForCheckIn.id}/check-in`, {
        earlyCheckInSurcharge: earlySurcharge,
      });
      setMsg('Khách đã nhận phòng thành công!');
      setSelectedBookingForCheckIn(null);
      setEarlySurcharge(0);
      fetchData();
    } catch (err) {
      setError(err.message || 'Lỗi nhận phòng.');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!selectedBookingForService || !selectedServiceId) return;
    setMsg(null);
    setError(null);
    try {
      const res = await api.post(`/services/booking/${selectedBookingForService.id}`, {
        extraServiceId: selectedServiceId,
        quantity: serviceQuantity,
      });
      setMsg(res.data.message || 'Thêm dịch vụ phát sinh vào hóa đơn thành công!');
      setSelectedServiceId('');
      setServiceQuantity(1);
      fetchData();
    } catch (err) {
      setError(err.message || 'Lỗi thêm dịch vụ.');
    }
  };

  const handleUpdateServiceOrderQty = async (order, delta) => {
    const newQty = order.quantity + delta;
    if (newQty < 1) return;
    setMsg(null);
    setError(null);
    try {
      const res = await api.put(`/services/orders/${order.id}`, { quantity: newQty });
      setMsg(res.data.message || 'Đã cập nhật số lượng dịch vụ phát sinh!');
      fetchData();
    } catch (err) {
      setError(err.message || 'Lỗi cập nhật dịch vụ.');
    }
  };

  const handleDeleteServiceOrder = async (order) => {
    setMsg(null);
    setError(null);
    try {
      const res = await api.delete(`/services/orders/${order.id}`);
      setMsg(res.data.message || 'Đã xóa dịch vụ phát sinh khỏi hóa đơn phòng!');
      fetchData();
    } catch (err) {
      setError(err.message || 'Lỗi xóa dịch vụ.');
    }
  };

  const handleConfirmCheckOut = async () => {
    if (!selectedBookingForCheckOut) return;
    setMsg(null);
    setError(null);
    try {
      const res = await api.put(`/bookings/${selectedBookingForCheckOut.id}/check-out`, {
        lateCheckOutSurcharge: lateSurcharge,
        paymentMethod: settleMethod,
      });
      setReceiptBooking(res.data.data);
      setMsg('Làm thủ tục trả phòng và xuất hóa đơn chi tiết thành công!');
      setSelectedBookingForCheckOut(null);
      setLateSurcharge(0);
      fetchData();
    } catch (err) {
      setError(err.message || 'Lỗi trả phòng.');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
          Bàn Làm Việc Nghiệp Vụ Lễ Tân (Reception Desk)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Xử lý thủ tục Nhận phòng (gán số phòng cụ thể), Quản lý dịch vụ phát sinh và Trả phòng xuất hóa đơn chi tiết.
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('CHECK_IN')}
          className={`pb-3 px-2 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'CHECK_IN'
              ? 'border-[#0B192C] text-[#0B192C]'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <ConciergeBell className="w-4 h-4" />
          <span>1. Thủ Tục Nhận Phòng (Check-in) ({checkInList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('SERVICES')}
          className={`pb-3 px-2 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'SERVICES'
              ? 'border-[#0B192C] text-[#0B192C]'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>2. Ghi Nhận & Quản Lý Dịch Vụ Phát Sinh ({checkedInList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CHECK_OUT')}
          className={`pb-3 px-2 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'CHECK_OUT'
              ? 'border-[#0B192C] text-[#0B192C]'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <LogOut className="w-4 h-4" />
          <span>3. Thủ Tục Trả Phòng & Quyết Toán (Check-out) ({checkedInList.length})</span>
        </button>
      </div>

      {/* TAB 1: CHECK-IN */}
      {activeTab === 'CHECK_IN' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif font-bold text-slate-900 text-base">
              Danh sách đơn chờ tiếp nhận ({checkInList.length})
            </h3>
            {checkInList.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                Hiện không có đơn nào đang chờ nhận phòng.
              </div>
            ) : (
              <div className="space-y-3">
                {checkInList.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => handleSelectBookingForCheckIn(b)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedBookingForCheckIn?.id === b.id
                        ? 'border-[#C5A880] bg-[#C5A880]/5 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-slate-900 text-sm block">
                          {b.bookingCode}
                        </span>
                        <span className="font-semibold text-slate-800 text-sm">{b.customerName}</span>
                        <span className="text-slate-500 block">SĐT: {b.customerPhone}</span>
                      </div>
                      <div className="text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          {b.status}
                        </span>
                        <span className="block mt-1 font-bold text-slate-900">
                          {b.finalAmount.toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-600">
                      <span>Lưu trú: {new Date(b.checkInDate).toLocaleDateString('vi-VN')} → {new Date(b.checkOutDate).toLocaleDateString('vi-VN')}</span>
                      <span className="font-medium text-slate-900">
                        {b.items?.map((i) => `${i.roomType?.name} (x${i.quantity})`).join(', ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Panel: Assign Room & Check-in */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-md space-y-5">
            <h4 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
              Gán Số Phòng & Nhận Phòng
            </h4>

            {selectedBookingForCheckIn ? (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Khách hàng:</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedBookingForCheckIn.customerName}</span>
                  <span className="text-slate-500 block">Mã đơn: {selectedBookingForCheckIn.bookingCode}</span>
                </div>

                {/* Items & Physical Room Dropdowns */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <span className="font-semibold text-slate-700 block">Gán số phòng cụ thể:</span>
                  {selectedBookingForCheckIn.items?.map((item) => {
                    const availableRooms = availableRoomsForItem[item.id] || [];
                    return (
                      <div key={item.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <span className="font-bold text-slate-800 block">{item.roomType?.name}</span>
                        <select
                          value={item.roomId || ''}
                          onChange={(e) => handleAssignRoom(item.id, e.target.value)}
                          className="w-full p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                        >
                          <option value="">-- Chọn số phòng trống --</option>
                          {item.room && (
                            <option value={item.room.id}>
                              Phòng hiện tại: {item.room.roomNumber} (Tầng {item.room.floor})
                            </option>
                          )}
                          {availableRooms.map((r) => (
                            <option key={r.id} value={r.id}>
                              Phòng {r.roomNumber} (Tầng {r.floor} - {r.operationalStatus})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>

                {/* Optional Early Check-in Surcharge */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Phụ thu nhận phòng sớm (nếu có):
                  </label>
                  <input
                    type="number"
                    value={earlySurcharge}
                    onChange={(e) => setEarlySurcharge(Number(e.target.value))}
                    step="50000"
                    placeholder="0 đ"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium"
                  />
                </div>

                <button
                  onClick={handleConfirmCheckIn}
                  className="w-full py-3 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <CheckCircle className="w-4 h-4 text-[#C5A880]" />
                  <span>Xác Nhận Nhận Phòng (Check-in)</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">
                Chọn một đơn đặt phòng từ danh sách bên trái để thực hiện gán phòng và check-in.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EXTRA SERVICES */}
      {activeTab === 'SERVICES' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif font-bold text-slate-900 text-base">
              Khách đang lưu trú tại khách sạn ({checkedInList.length})
            </h3>
            {checkedInList.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                Hiện chưa có phòng nào đang lưu trú.
              </div>
            ) : (
              <div className="space-y-3">
                {checkedInList.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBookingForService(b)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedBookingForService?.id === b.id
                        ? 'border-[#C5A880] bg-[#C5A880]/5 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-slate-900 text-sm block">
                          {b.bookingCode} - Phòng: {b.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(', ') || 'Chưa gán'}
                        </span>
                        <span className="font-semibold text-slate-800 text-sm">{b.customerName}</span>
                      </div>
                      <div className="text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          CHECKED_IN
                        </span>
                        <span className="block mt-1 font-bold text-slate-900">
                          Bill: {b.finalAmount.toLocaleString('vi-VN')} đ
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          Dịch vụ: {(b.totalServiceAmount || 0).toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                    </div>

                    {/* Services already ordered */}
                    {b.serviceOrders && b.serviceOrders.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 text-[10px]">
                        {b.serviceOrders.map((so) => (
                          <span key={so.id} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                            {so.extraService?.name} (x{so.quantity}) — {(so.totalPrice || 0).toLocaleString('vi-VN')} đ
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action: Add & Manage Room Services */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-md space-y-5">
            <h4 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
              Ghi Nhận & Quản Lý Dịch Vụ Phát Sinh
            </h4>

            {selectedBookingForService ? (
              <div className="space-y-5 text-xs">
                <form onSubmit={handleAddService} className="space-y-3.5">
                  <div>
                    <span className="text-slate-400 block">Đang chọn:</span>
                    <span className="font-bold text-slate-900 text-sm">{selectedBookingForService.customerName}</span>
                    <span className="text-slate-500 block">
                      Đơn: {selectedBookingForService.bookingCode} • Phòng:{' '}
                      {selectedBookingForService.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(', ')}
                    </span>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Chọn dịch vụ phụ:
                    </label>
                    <select
                      required
                      value={selectedServiceId}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800"
                    >
                      <option value="">-- Danh mục dịch vụ --</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.price.toLocaleString('vi-VN')} đ / {s.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Số lượng sử dụng:
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={serviceQuantity}
                      onChange={(e) => setServiceQuantity(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    <PlusCircle className="w-4 h-4 text-[#C5A880]" />
                    <span>Thêm Vào Hóa Đơn Phòng</span>
                  </button>
                </form>

                {/* Detailed Services Already Ordered on This Room */}
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      Dịch vụ đã ghi nhận ({selectedBookingForService.serviceOrders?.length || 0})
                    </span>
                    <span className="font-bold text-[#1E3E62]">
                      {(selectedBookingForService.totalServiceAmount || 0).toLocaleString('vi-VN')} đ
                    </span>
                  </div>

                  {!selectedBookingForService.serviceOrders || selectedBookingForService.serviceOrders.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic">Phòng này chưa có dịch vụ phát sinh.</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {selectedBookingForService.serviceOrders.map((so) => (
                        <div
                          key={so.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{so.extraService?.name}</p>
                            <p className="text-[10px] text-slate-500">
                              {(so.unitPrice || 0).toLocaleString('vi-VN')} đ × {so.quantity} ={' '}
                              <strong className="text-slate-800">{(so.totalPrice || 0).toLocaleString('vi-VN')} đ</strong>
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleUpdateServiceOrderQty(so, -1)}
                              disabled={so.quantity <= 1}
                              className="w-6 h-6 rounded bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center disabled:opacity-40"
                              title="Giảm số lượng"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateServiceOrderQty(so, 1)}
                              className="w-6 h-6 rounded bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center"
                              title="Tăng số lượng"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteServiceOrder(so)}
                              className="w-6 h-6 rounded bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center ml-0.5"
                              title="Xóa dịch vụ này"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">
                Chọn một phòng đang lưu trú từ danh sách bên trái để thêm hoặc chỉnh sửa dịch vụ phát sinh.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CHECK-OUT */}
      {activeTab === 'CHECK_OUT' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif font-bold text-slate-900 text-base">
              Chọn phòng làm thủ tục Trả phòng (Check-out)
            </h3>
            {checkedInList.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                Hiện không có phòng nào đang lưu trú.
              </div>
            ) : (
              <div className="space-y-3">
                {checkedInList.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => {
                      setSelectedBookingForCheckOut(b);
                      setLateSurcharge(0);
                    }}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedBookingForCheckOut?.id === b.id
                        ? 'border-[#C5A880] bg-[#C5A880]/5 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-slate-900 text-sm block">
                          Phòng: {b.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(', ')} ({b.bookingCode})
                        </span>
                        <span className="font-semibold text-slate-800 text-sm">{b.customerName}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 text-sm block">
                          Tổng bill: {b.finalAmount.toLocaleString('vi-VN')} đ
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Đã trả: {b.payments?.filter((p) => p.status === 'SUCCESS').reduce((sum, p) => sum + p.amount, 0).toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                    </div>

                    {b.serviceOrders && b.serviceOrders.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 text-[10px]">
                        {b.serviceOrders.map((so) => (
                          <span key={so.id} className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 font-medium border border-amber-200">
                            {so.extraService?.name} (x{so.quantity}) — {(so.totalPrice || 0).toLocaleString('vi-VN')} đ
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action: Settlement Bill */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-md space-y-4">
            <h4 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
              Quyết Toán Hóa Đơn Trả Phòng
            </h4>

            {selectedBookingForCheckOut ? (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Khách hàng:</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedBookingForCheckOut.customerName}</span>
                  <span className="text-slate-500 block">
                    Đơn: {selectedBookingForCheckOut.bookingCode} • Phòng:{' '}
                    {selectedBookingForCheckOut.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(', ')}
                  </span>
                </div>

                {/* Chi tiết tất cả dịch vụ khách đã dùng */}
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-2">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
                    <span>Chi tiết dịch vụ phát sinh ({selectedBookingForCheckOut.serviceOrders?.length || 0} mục)</span>
                  </span>
                  {!selectedBookingForCheckOut.serviceOrders || selectedBookingForCheckOut.serviceOrders.length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic">Khách không sử dụng dịch vụ phát sinh.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {selectedBookingForCheckOut.serviceOrders.map((so, idx) => (
                        <div key={so.id || idx} className="flex justify-between items-start gap-2 text-[11px] border-b border-amber-200/50 pb-1 last:border-b-0 last:pb-0">
                          <div>
                            <span className="font-semibold text-slate-900 block">{so.extraService?.name}</span>
                            <span className="text-[10px] text-slate-500">
                              {so.quantity} {so.extraService?.unit || 'lần'} × {(so.unitPrice || 0).toLocaleString('vi-VN')} đ
                            </span>
                          </div>
                          <span className="font-bold text-slate-800 shrink-0">
                            {(so.totalPrice || 0).toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Surcharge late checkout */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Phụ thu trả phòng muộn (nếu có):
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={lateSurcharge}
                    onChange={(e) => setLateSurcharge(Math.max(0, Number(e.target.value)))}
                    step="50000"
                    placeholder="0 đ"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium"
                  />
                </div>

                {/* Balance Due Calculation */}
                {(() => {
                  const paid = selectedBookingForCheckOut.payments
                    ?.filter((p) => p.status === 'SUCCESS')
                    .reduce((sum, p) => sum + p.amount, 0) || 0;
                  const existingSurcharge = selectedBookingForCheckOut.surchargeAmount || 0;
                  const totalSurcharge = existingSurcharge + (lateSurcharge || 0);
                  const totalService = selectedBookingForCheckOut.serviceOrders?.length
                    ? selectedBookingForCheckOut.serviceOrders.reduce((s, o) => s + (o.totalPrice || 0), 0)
                    : selectedBookingForCheckOut.totalServiceAmount || 0;
                  const subTotal = selectedBookingForCheckOut.totalRoomAmount + totalService + totalSurcharge;
                  const vat = Math.round(subTotal * 0.08);
                  const total = subTotal + vat;
                  const balance = Math.max(0, total - paid);
                  return (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span>Tiền phòng:</span>
                        <span>{selectedBookingForCheckOut.totalRoomAmount.toLocaleString('vi-VN')} đ</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tổng dịch vụ phát sinh:</span>
                        <span className="font-semibold text-slate-800">{totalService.toLocaleString('vi-VN')} đ</span>
                      </div>
                      {totalSurcharge > 0 && (
                        <div className="flex justify-between">
                          <span>Phụ thu nhận sớm / trả muộn:</span>
                          <span>{totalSurcharge.toLocaleString('vi-VN')} đ</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-600">
                        <span>Thuế VAT (8%):</span>
                        <span className="font-semibold text-slate-800">+{vat.toLocaleString('vi-VN')} đ</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-800 pt-1 border-t border-slate-200">
                        <span>Tổng hóa đơn:</span>
                        <span>{total.toLocaleString('vi-VN')} đ</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Đã thanh toán trước:</span>
                        <span>- {paid.toLocaleString('vi-VN')} đ</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                        <span>Cần thu còn lại:</span>
                        <span className="text-emerald-700">{balance.toLocaleString('vi-VN')} đ</span>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Phương thức thu số dư còn lại:
                  </label>
                  <select
                    value={settleMethod}
                    onChange={(e) => setSettleMethod(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium"
                  >
                    <option value="HOTEL_PAY">Tiền mặt tại quầy lễ tân</option>
                    <option value="POS_CARD">Quẹt thẻ ngân hàng POS</option>
                    <option value="QR_TRANSFER">Quét mã QR Chuyển khoản</option>
                  </select>
                </div>

                <button
                  onClick={handleConfirmCheckOut}
                  className="w-full py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <LogOut className="w-4 h-4 text-white" />
                  <span>Hoàn Tất Trả Phòng & Xuất Hóa Đơn</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">
                Chọn một phòng từ danh sách bên trái để xem chi tiết dịch vụ, quyết toán và check-out.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Invoice modal */}
      {receiptBooking && (
        <ReceiptModal
          booking={receiptBooking}
          onClose={() => setReceiptBooking(null)}
        />
      )}
    </div>
  );
}
