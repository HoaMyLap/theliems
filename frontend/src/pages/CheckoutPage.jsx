import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import ReceiptModal from '../components/ReceiptModal';
import {
  ShieldCheck,
  CreditCard,
  Building,
  QrCode,
  CheckCircle,
  AlertCircle,
  Calendar,
  Users,
  Lock,
  ArrowRight,
  ArrowLeft,
  Clock,
  HelpCircle,
  X,
  Sparkles,
  Plus,
  Minus,
} from 'lucide-react';

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const roomTypeId = searchParams.get('roomTypeId');

  // Mặc định ngày mai nhận, 2 ngày sau trả nếu không có trong URL
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next2Days = new Date();
  next2Days.setDate(next2Days.getDate() + 3);
  const formatDate = (d) => d.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || formatDate(tomorrow));
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || formatDate(next2Days));
  const [quantity, setQuantity] = useState(parseInt(searchParams.get('quantity') || '1'));

  const [roomType, setRoomType] = useState(null);
  const [availableServices, setAvailableServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState({}); // { [serviceId]: quantity }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form inputs
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('HOTEL_PAY'); // HOTEL_PAY, VNPAY_SIMULATOR, QR_TRANSFER
  const [agreedPolicy, setAgreedPolicy] = useState(true);

  // Success state & modals
  const [createdBooking, setCreatedBooking] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.fullName || '');
      if (!customerEmail) setCustomerEmail(user.email || '');
      if (!customerPhone) setCustomerPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    async function fetchRoomAndServices() {
      if (!roomTypeId) {
        navigate('/rooms');
        return;
      }
      try {
        const [roomRes, servicesRes] = await Promise.all([
          api.get(`/rooms/types/${roomTypeId}`),
          api.get('/services').catch(() => ({ data: { data: [] } })),
        ]);
        setRoomType(roomRes.data.data);
        setAvailableServices(servicesRes.data.data || []);
      } catch (err) {
        setError('Không tìm thấy thông tin loại phòng.');
      } finally {
        setLoading(false);
      }
    }
    fetchRoomAndServices();
  }, [roomTypeId]);

  const toggleService = (serviceId) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (next[serviceId]) {
        delete next[serviceId];
      } else {
        next[serviceId] = 1;
      }
      return next;
    });
  };

  const updateServiceQty = (serviceId, delta) => {
    setSelectedServices((prev) => {
      const current = prev[serviceId] || 0;
      const updated = current + delta;
      const next = { ...prev };
      if (updated <= 0) {
        delete next[serviceId];
      } else {
        next[serviceId] = updated;
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
        <div className="w-12 h-12 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const nights = Math.max(1, Math.ceil(Math.abs(outDate - inDate) / (1000 * 60 * 60 * 24)));
  const roomAmount = (roomType?.basePrice || 0) * quantity * nights;

  const selectedServiceList = availableServices
    .filter((s) => selectedServices[s.id] > 0)
    .map((s) => ({
      ...s,
      quantity: selectedServices[s.id],
      totalPrice: s.price * selectedServices[s.id],
    }));

  const serviceAmount = selectedServiceList.reduce((sum, s) => sum + s.totalPrice, 0);
  const subTotal = roomAmount + serviceAmount;
  const vatAmount = Math.round(subTotal * 0.08); // Thuế VAT 8%
  const totalAmount = subTotal + vatAmount;

  // Xử lý ảnh an toàn (tránh lỗi JSON.parse khi images đã là Array)
  const roomImages = Array.isArray(roomType?.images)
    ? roomType.images
    : typeof roomType?.images === 'string'
    ? (() => { try { return JSON.parse(roomType.images); } catch (e) { return []; } })()
    : [];
  const roomThumbnail = roomImages[0] || 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';

  const getPaymentMethodName = (method) => {
    switch (method) {
      case 'MOMO':
        return 'Ví điện tử MoMo (Quét mã QR MoMo & App)';
      case 'VNPAY_SIMULATOR':
        return 'Cổng thanh toán VNPay Sandbox';
      case 'QR_TRANSFER':
        return 'Chuyển khoản VietQR Ngân hàng';
      case 'HOTEL_PAY':
      default:
        return 'Thanh toán tại quầy lễ tân khi Check-in';
    }
  };

  const handleInitiateSubmit = (e) => {
    e.preventDefault();

    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setError('Vui lòng điền đầy đủ họ tên, email và số điện thoại.');
      return;
    }

    if (!checkIn || !checkOut || inDate >= outDate) {
      setError('Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.');
      return;
    }

    if (!agreedPolicy) {
      setError('Bạn vui lòng đọc và đồng ý với điều khoản & chính sách khách sạn.');
      return;
    }

    setError(null);
    setShowConfirmModal(true);
  };

  const handleExecuteBooking = async () => {
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        checkInDate: checkIn,
        checkOutDate: checkOut,
        adults: roomType?.capacityAdults || 2,
        children: roomType?.capacityChildren || 0,
        specialRequests,
        items: [{ roomTypeId: roomType.id, quantity }],
        services: selectedServiceList.map((s) => ({
          extraServiceId: s.id,
          quantity: s.quantity,
        })),
        paymentMethod,
      };

      const res = await api.post('/bookings', payload);
      const bookingData = res.data.data;

      // Nếu thanh toán online mô phỏng:
      if (paymentMethod === 'VNPAY_SIMULATOR' || paymentMethod === 'QR_TRANSFER' || paymentMethod === 'MOMO') {
        try {
          const intentRes = await api.post('/payments/create-intent', {
            bookingId: bookingData.id,
            paymentMethod,
          });

          await api.post('/payments/confirm', {
            transactionCode: intentRes.data.data.transactionCode,
            status: 'SUCCESS',
          });

          bookingData.paymentStatus = 'PAID';
          bookingData.status = 'CONFIRMED';
        } catch (payErr) {
          console.warn('Lỗi thanh toán mô phỏng:', payErr);
        }
      }

      setShowConfirmModal(false);
      setCreatedBooking(bookingData);
      setShowReceipt(true);
    } catch (err) {
      setError(err.message || 'Không thể tạo đơn đặt phòng.');
      setShowConfirmModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0B192C] text-white py-10 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Hoàn tất đặt phòng
          </span>
          <h1 className="font-serif text-3xl font-bold">Xác Nhận Thông Tin & Đặt Phòng</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <form onSubmit={handleInitiateSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          {/* Form Left 2 cols */}
          <div className="lg:col-span-2 space-y-8">
            {error && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Step 1: Stay Dates & Room Selection */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0B192C] text-white text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  <span>Lịch trình lưu trú & Số lượng phòng</span>
                </h3>
                <span className="text-xs text-[#1E3E62] font-semibold">
                  {nights} đêm lưu trú
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Ngày nhận phòng (Check-in) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800 focus:outline-none focus:border-[#C5A880]"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Nhận phòng từ 14:00</span>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Ngày trả phòng (Check-out) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={checkIn}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800 focus:outline-none focus:border-[#C5A880]"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Trả phòng trước 12:00</span>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Số lượng phòng
                  </label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-800 focus:outline-none focus:border-[#C5A880]"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n} Phòng</option>
                    ))}
                  </select>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{roomType?.capacityAdults} người lớn / phòng</span>
                </div>
              </div>
            </div>

            {/* Step 2: Guest Information */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0B192C] text-white text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  <span>Thông tin khách liên hệ</span>
                </h3>
                {!user ? (
                  <span className="text-[11px] text-[#1E3E62] bg-blue-50 px-2.5 py-0.5 rounded-full font-medium">
                    Đặt nhanh vãng lai (Guest)
                  </span>
                ) : (
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-medium">
                    Tài khoản: {user.fullName}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Họ và tên khách hàng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn An"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Số điện thoại liên hệ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ví dụ: 0912345678"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">
                    Địa chỉ Email nhận phiếu xác nhận <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Ví dụ: an.nguyen@gmail.com"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">
                    Yêu cầu đặc biệt (Tùy chọn)
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Ví dụ: Phòng tầng cao yên tĩnh, chuẩn bị giường đôi, check-in sớm..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Extra Hotel Services (Optional Add-ons) */}
            {availableServices.length > 0 && (
              <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#0B192C] text-white text-xs flex items-center justify-center font-bold">
                      3
                    </span>
                    <span>Chọn thêm dịch vụ tiện ích của khách sạn</span>
                  </h3>
                  <span className="text-[11px] text-[#9A7B4F] bg-amber-50 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Tùy chọn ({selectedServiceList.length} đã chọn)</span>
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  Quý khách có thể đặt trước buffet sáng, đưa đón sân bay, spa hoặc các tiện ích khác để khách sạn chuẩn bị chu đáo trước khi nhận phòng.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {availableServices.map((svc) => {
                    const qty = selectedServices[svc.id] || 0;
                    const isSelected = qty > 0;
                    return (
                      <div
                        key={svc.id}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'border-[#C5A880] bg-[#C5A880]/5 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleService(svc.id)}
                              className="mt-1 accent-[#0B192C] w-4 h-4 rounded"
                            />
                            <div>
                              <span className="font-bold text-xs text-slate-900 block">
                                {svc.name}
                              </span>
                              {svc.description && (
                                <span className="text-[11px] text-slate-500 block mt-0.5 line-clamp-2">
                                  {svc.description}
                                </span>
                              )}
                            </div>
                          </label>
                          <div className="text-right shrink-0">
                            <span className="font-bold text-xs text-[#1E3E62] block">
                              {svc.price.toLocaleString('vi-VN')} đ
                            </span>
                            <span className="text-[10px] text-slate-400">/ {svc.unit}</span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-slate-500">Số lượng:</span>
                              <button
                                type="button"
                                onClick={() => updateServiceQty(svc.id, -1)}
                                className="w-6 h-6 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-700"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-bold text-slate-900 w-6 text-center">{qty}</span>
                              <button
                                type="button"
                                onClick={() => updateServiceQty(svc.id, 1)}
                                className="w-6 h-6 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-700"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="font-bold text-[#0B192C]">
                              {(svc.price * qty).toLocaleString('vi-VN')} đ
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Payment Method */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0B192C] text-white text-xs flex items-center justify-center font-bold">
                    {availableServices.length > 0 ? 4 : 3}
                  </span>
                  <span>Phương thức thanh toán</span>
                </h3>
              </div>

              <div className="space-y-3">
                {/* Option 1: Hotel Pay */}
                <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'HOTEL_PAY'
                    ? 'border-[#C5A880] bg-[#C5A880]/5'
                    : 'border-slate-200 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="HOTEL_PAY"
                    checked={paymentMethod === 'HOTEL_PAY'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-[#C5A880]"
                  />
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Building className="w-4 h-4 text-[#1E3E62]" />
                      <span>Thanh toán tại khách sạn khi nhận phòng (Khuyên dùng)</span>
                    </span>
                    <p className="text-xs text-slate-500">
                      Quý khách thanh toán bằng tiền mặt hoặc quẹt thẻ POS tại quầy lễ tân khi làm thủ tục check-in.
                    </p>
                  </div>
                </label>

                {/* Option 2: MoMo E-Wallet */}
                <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'MOMO'
                    ? 'border-[#D82D8B] bg-[#D82D8B]/5'
                    : 'border-slate-200 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="MOMO"
                    checked={paymentMethod === 'MOMO'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-[#D82D8B]"
                  />
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-[#D82D8B] text-white flex items-center justify-center font-bold text-[10px]">
                        M
                      </div>
                      <span>Ví điện tử MoMo (Quét mã QR MoMo & App)</span>
                    </span>
                    <p className="text-xs text-slate-500">
                      Mở ứng dụng MoMo trên điện thoại quét mã QR hoặc bấm thanh toán tức thì, xác nhận tự động.
                    </p>
                  </div>
                </label>

                {/* Option 3: VNPay Simulator */}
                <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'VNPAY_SIMULATOR'
                    ? 'border-[#C5A880] bg-[#C5A880]/5'
                    : 'border-slate-200 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="VNPAY_SIMULATOR"
                    checked={paymentMethod === 'VNPAY_SIMULATOR'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-[#C5A880]"
                  />
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#1E3E62]" />
                      <span>Cổng thanh toán VNPay (Mô phỏng Sandbox)</span>
                    </span>
                    <p className="text-xs text-slate-500">
                      Mô phỏng giao dịch trực tuyến qua cổng VNPay với thẻ ATM nội địa / Visa / Mastercard.
                    </p>
                  </div>
                </label>

                {/* Option 3: QR Transfer */}
                <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'QR_TRANSFER'
                    ? 'border-[#C5A880] bg-[#C5A880]/5'
                    : 'border-slate-200 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="QR_TRANSFER"
                    checked={paymentMethod === 'QR_TRANSFER'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-[#C5A880]"
                  />
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-[#1E3E62]" />
                      <span>Chuyển khoản VietQR Ngân Hàng Tức Thì</span>
                    </span>
                    <p className="text-xs text-slate-500">
                      Quét mã QR qua ứng dụng ngân hàng bất kỳ để xác nhận thanh toán tự động trong 30 giây.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Step 4: Terms Agreement */}
            <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedPolicy}
                  onChange={(e) => setAgreedPolicy(e.target.checked)}
                  className="mt-0.5 accent-[#C5A880]"
                />
                <span>
                  Tôi đã đọc và đồng ý với <strong>Điều khoản dịch vụ</strong> và <strong>Chính sách hủy phòng</strong> của THE LIEMS Hotel (Miễn phí hủy trước 48h, giờ nhận phòng 14:00, trả phòng 12:00).
                </span>
              </label>
            </div>
          </div>

          {/* Booking Summary Sticky (Right 1 col) */}
          <div className="lg:col-span-1 sticky top-28 space-y-4">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xl space-y-5">
              <h3 className="font-serif text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Tóm tắt đặt phòng
              </h3>

              {/* Room preview */}
              <div className="flex gap-3">
                <img
                  src={roomThumbnail}
                  alt={roomType?.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div>
                  <h4 className="font-serif font-bold text-sm text-slate-900 leading-tight">
                    {roomType?.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {quantity} phòng × {nights} đêm
                  </p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                    ✓ Miễn phí hủy trước 48h
                  </p>
                </div>
              </div>

              {/* Details table */}
              <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Nhận phòng:</span>
                  </span>
                  <span className="font-semibold text-slate-800">{checkIn} (14:00)</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Trả phòng:</span>
                  </span>
                  <span className="font-semibold text-slate-800">{checkOut} (12:00)</span>
                </div>
                <div className="flex justify-between">
                  <span>Thời gian lưu trú:</span>
                  <span className="font-semibold text-slate-800">{nights} đêm</span>
                </div>
              </div>

              {/* Price Calculation */}
              <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                <div className="flex justify-between text-slate-600">
                  <span>Đơn giá phòng:</span>
                  <span>{(roomType?.basePrice || 0).toLocaleString('vi-VN')} đ/đêm</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tiền phòng ({quantity} phòng × {nights} đêm):</span>
                  <span>{roomAmount.toLocaleString('vi-VN')} đ</span>
                </div>
                {selectedServiceList.length > 0 && (
                  <div className="pt-1.5 border-t border-dashed border-slate-200 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700 block">
                      Dịch vụ chọn thêm ({selectedServiceList.length}):
                    </span>
                    {selectedServiceList.map((s) => (
                      <div key={s.id} className="flex justify-between text-[11px] text-slate-600">
                        <span className="truncate pr-2">• {s.name} (×{s.quantity})</span>
                        <span className="shrink-0 font-medium">{s.totalPrice.toLocaleString('vi-VN')} đ</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Thuế VAT (8%):</span>
                  <span className="font-semibold text-slate-800">+{vatAmount.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Tổng thanh toán:</span>
                  <span className="text-[#1E3E62]">{totalAmount.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#0B192C] to-[#1E3E62] hover:from-[#1E3E62] hover:to-[#0B192C] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <span>Đang khởi tạo đơn...</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#C5A880]" />
                    <span>Xác Nhận & Đặt Phòng</span>
                  </>
                )}
              </button>

              {/* Quay lại danh sách phòng */}
              <button
                type="button"
                onClick={() => navigate('/rooms')}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
                <span>Quay về chọn phòng khác</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Bảo mật dữ liệu chuẩn mã hóa SSL 256-bit</span>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Modal Xác Nhận Chắc Chắn Đặt Phòng */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="bg-[#0B192C] text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C5A880]/20 border border-[#C5A880]/40 flex items-center justify-center text-[#C5A880]">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold">Xác Nhận Đặt Phòng</h3>
                  <p className="text-xs text-slate-300">Quý khách vui lòng kiểm tra lại thông tin trước khi tiếp tục</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                title="Đóng / Quay lại"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto text-sm text-slate-700">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Bạn có <strong>chắc chắn</strong> muốn gửi yêu cầu đặt phòng này? Nếu cần chỉnh sửa ngày đi, số khách hoặc đổi hạng phòng, bạn có thể bấm <strong>"Quay lại chỉnh sửa"</strong> để quay về.
                </span>
              </div>

              {/* Tóm tắt thông tin đặt phòng */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="font-semibold text-slate-500">Hạng phòng:</span>
                  <span className="font-bold text-slate-900 text-sm">{roomType?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Số lượng phòng:</span>
                  <span className="font-semibold text-slate-800">{quantity} phòng</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Thời gian lưu trú:</span>
                  <span className="font-semibold text-slate-800">{checkIn} (14:00) → {checkOut} (12:00) ({nights} đêm)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Khách đại diện:</span>
                  <span className="font-semibold text-slate-800">{customerName} ({customerPhone})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email nhận vé:</span>
                  <span className="font-semibold text-slate-800">{customerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phương thức thanh toán:</span>
                  <span className="font-semibold text-[#0B192C]">{getPaymentMethodName(paymentMethod)}</span>
                </div>

                {/* Chi phí */}
                <div className="pt-2 border-t border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>Tiền phòng:</span>
                    <span>{roomAmount.toLocaleString('vi-VN')} đ</span>
                  </div>
                  {selectedServiceList.length > 0 && (
                    <div className="space-y-1 py-1 border-y border-dashed border-slate-200">
                      <span className="font-semibold text-slate-700 block">Dịch vụ đặt kèm:</span>
                      {selectedServiceList.map((s) => (
                        <div key={s.id} className="flex justify-between text-[11px] text-slate-600">
                          <span>• {s.name} (×{s.quantity} {s.unit})</span>
                          <span>{s.totalPrice.toLocaleString('vi-VN')} đ</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500">
                    <span>Thuế VAT (8%):</span>
                    <span>+{vatAmount.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#0B192C] pt-1 border-t border-dashed border-slate-300">
                    <span>Tổng tiền thanh toán:</span>
                    <span className="text-base text-[#1E3E62]">{totalAmount.toLocaleString('vi-VN')} đ</span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 italic text-center">
                * Khi chọn "Đồng ý & Đặt phòng", hệ thống sẽ khởi tạo mã đặt phòng chính thức và gửi phiếu xác nhận (E-Voucher) kèm mã QR về email của bạn.
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại chỉnh sửa</span>
              </button>

              <button
                type="button"
                onClick={handleExecuteBooking}
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0B192C] to-[#1E3E62] hover:from-[#1E3E62] hover:to-[#0B192C] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <span>Đang khởi tạo đơn...</span>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-[#C5A880]" />
                    <span>Đồng ý & Đặt phòng</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Electronic Voucher Receipt Modal */}
      {showReceipt && createdBooking && (
        <ReceiptModal
          booking={createdBooking}
          onClose={() => {
            setShowReceipt(false);
            navigate(`/lookup?code=${createdBooking.bookingCode}&contact=${createdBooking.customerEmail}`);
          }}
        />
      )}
    </div>
  );
}
