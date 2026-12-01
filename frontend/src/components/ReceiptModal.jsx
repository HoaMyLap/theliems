import React, { useState } from 'react';
import {
  X,
  Printer,
  Building2,
  QrCode,
  MailCheck,
  FileText,
  Sparkles,
} from 'lucide-react';

export default function ReceiptModal({ booking, onClose }) {
  const [activeTab, setActiveTab] = useState('VOUCHER'); // 'VOUCHER' | 'EMAIL'

  if (!booking) return null;

  const isCheckoutInvoice = booking.status === 'CHECKED_OUT' || Boolean(booking.checkedOutAt);
  const serviceOrders = booking.serviceOrders || [];
  const totalServiceCalc =
    serviceOrders.length > 0
      ? serviceOrders.reduce((sum, so) => sum + (so.totalPrice || 0), 0)
      : booking.totalServiceAmount || 0;
  const subTotal =
    (booking.totalRoomAmount || 0) +
    totalServiceCalc +
    (booking.surchargeAmount || 0);
  const vatDisplay =
    booking.vatAmount !== undefined && booking.vatAmount !== null
      ? booking.vatAmount
      : Math.round(subTotal * 0.08);
  const paidTotal = (booking.payments || [])
    .filter((p) => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-6">
        {/* Header Tabs (No print) */}
        <div className="px-6 py-3 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('VOUCHER')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeTab === 'VOUCHER'
                  ? 'bg-[#C5A880] text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isCheckoutInvoice ? 'Hóa Đơn Thanh Toán Chi Tiết' : 'Phiếu Xác Nhận (Voucher)'}</span>
            </button>
            <button
              onClick={() => setActiveTab('EMAIL')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeTab === 'EMAIL'
                  ? 'bg-[#C5A880] text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MailCheck className="w-3.5 h-3.5" />
              <span>Thư Email Tự Động Gửi Khách</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'VOUCHER' && (
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isCheckoutInvoice ? 'In Hóa Đơn' : 'In Phiếu'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {activeTab === 'VOUCHER' ? (
          /* Printable Area */
          <div className="p-6 sm:p-8 print-area text-slate-800 max-h-[82vh] overflow-y-auto">
            {/* Brand header */}
            <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5 gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-[#C5A880] text-slate-950 flex items-center justify-center font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl font-bold tracking-wider text-slate-900">
                      THE LIEMS
                    </h2>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 block">
                      Luxury Hotel & Resort
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2 max-w-xs">
                  331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM<br />
                  Hotline: 1900 6868 | Email: THELIEM@gmail.com
                </p>
                <div className="mt-3">
                  <span className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    isCheckoutInvoice
                      ? 'bg-[#0B192C] text-[#C5A880]'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {isCheckoutInvoice ? 'HÓA ĐƠN THANH TOÁN & TRẢ PHÒNG' : 'PHIẾU XÁC NHẬN ĐẶT PHÒNG (VOUCHER)'}
                  </span>
                </div>
              </div>

              {/* Booking Code & QR Simulator */}
              <div className="text-right">
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-medium">MÃ ĐẶT PHÒNG</span>
                <span className="font-mono text-2xl font-bold text-[#1E3E62] block mt-0.5">
                  {booking.bookingCode}
                </span>
                <div className="mt-2 inline-flex flex-col items-center p-2 rounded-lg border border-slate-200 bg-slate-50">
                  <QrCode className="w-16 h-16 text-slate-800" />
                  <span className="text-[9px] text-slate-400 mt-0.5 font-mono">
                    {isCheckoutInvoice ? 'Invoice QR' : 'Scan check-in'}
                  </span>
                </div>
              </div>
            </div>

            {/* Guest and Stay Details */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  Thông tin khách hàng
                </span>
                <p className="font-semibold text-slate-900 text-sm">{booking.customerName}</p>
                <p className="text-slate-600 mt-0.5">SĐT: {booking.customerPhone}</p>
                <p className="text-slate-600">Email: {booking.customerEmail}</p>
                {booking.specialRequests && (
                  <p className="text-amber-800 mt-1 italic">Yêu cầu: {booking.specialRequests}</p>
                )}
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  Lịch trình lưu trú
                </span>
                <p className="text-slate-700">
                  <strong className="text-slate-900">Nhận phòng:</strong>{' '}
                  {booking.checkedInAt ? formatDateTime(booking.checkedInAt) : `${formatDate(booking.checkInDate)} (14:00)`}
                </p>
                <p className="text-slate-700 mt-0.5">
                  <strong className="text-slate-900">Trả phòng:</strong>{' '}
                  {booking.checkedOutAt ? formatDateTime(booking.checkedOutAt) : `${formatDate(booking.checkOutDate)} (12:00)`}
                </p>
                <p className="text-slate-600 mt-1">
                  Số khách: {booking.adults} người lớn, {booking.children} trẻ em
                </p>
              </div>
            </div>

            {/* 1. Room Items Table */}
            <div className="mt-6">
              <span className="font-bold text-slate-600 uppercase tracking-wider text-[10px] block mb-2">
                1. Chi tiết tiền phòng lưu trú
              </span>
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-2 px-2">Hạng phòng / Số phòng</th>
                    <th className="py-2 px-2 text-center">SL × Số đêm</th>
                    <th className="py-2 px-2 text-right">Đơn giá / đêm</th>
                    <th className="py-2 px-2 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {booking.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-2 font-semibold text-slate-900">
                        <span>{item.roomType?.name || 'Phòng'}</span>
                        {item.room?.roomNumber && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-100 text-[#1E3E62] font-mono text-[10px]">
                            Phòng {item.room.roomNumber}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {item.quantity} phòng × {item.nights || 1} đêm
                      </td>
                      <td className="py-2.5 px-2 text-right font-medium">
                        {item.unitPrice.toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-2.5 px-2 text-right font-bold text-slate-900">
                        {(item.unitPrice * item.quantity * (item.nights || 1)).toLocaleString('vi-VN')} đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 2. Detailed Extra Services Table */}
            {(serviceOrders.length > 0 || isCheckoutInvoice) && (
              <div className="mt-6">
                <span className="font-bold text-slate-600 uppercase tracking-wider text-[10px] flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span>2. Chi tiết dịch vụ phát sinh đã sử dụng ({serviceOrders.length} mục)</span>
                </span>

                {serviceOrders.length === 0 ? (
                  totalServiceCalc > 0 ? (
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                          <th className="py-2 px-2 w-8 text-center">STT</th>
                          <th className="py-2 px-2">Tên dịch vụ</th>
                          <th className="py-2 px-2 text-center">SL</th>
                          <th className="py-2 px-2 text-right">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-2 px-2 text-center text-slate-500">1</td>
                          <td className="py-2 px-2 font-semibold text-slate-900">Dịch vụ bổ trợ kèm gói lưu trú</td>
                          <td className="py-2 px-2 text-center">1</td>
                          <td className="py-2 px-2 text-right font-bold text-slate-900">
                            {totalServiceCalc.toLocaleString('vi-VN')} đ
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 italic">
                      Khách không sử dụng dịch vụ phát sinh nào trong thời gian lưu trú.
                    </div>
                  )
                ) : (
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <th className="py-2 px-2 w-8 text-center">STT</th>
                        <th className="py-2 px-2">Tên dịch vụ</th>
                        <th className="py-2 px-2 text-center">Đơn vị</th>
                        <th className="py-2 px-2 text-center">SL</th>
                        <th className="py-2 px-2 text-right">Đơn giá</th>
                        <th className="py-2 px-2 text-right">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {serviceOrders.map((so, idx) => (
                        <tr key={so.id || idx}>
                          <td className="py-2 px-2 text-center text-slate-500">{idx + 1}</td>
                          <td className="py-2 px-2">
                            <span className="font-semibold text-slate-900 block">
                              {so.extraService?.name || 'Dịch vụ phát sinh'}
                            </span>
                            {(so.orderedAt || so.recordedBy) && (
                              <span className="text-[10px] text-slate-400">
                                {so.orderedAt ? formatDateTime(so.orderedAt) : ''}
                                {so.recordedBy ? ` • NV: ${so.recordedBy}` : ''}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-2 text-center text-slate-600">
                            {so.extraService?.unit || 'lần'}
                          </td>
                          <td className="py-2 px-2 text-center font-semibold text-slate-800">
                            {so.quantity}
                          </td>
                          <td className="py-2 px-2 text-right font-medium">
                            {(so.unitPrice || 0).toLocaleString('vi-VN')} đ
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-slate-900">
                            {(so.totalPrice || 0).toLocaleString('vi-VN')} đ
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-slate-200 bg-slate-50/70 font-bold text-slate-900">
                        <td colSpan={5} className="py-2 px-2 text-right">
                          Tổng tiền dịch vụ phát sinh:
                        </td>
                        <td className="py-2 px-2 text-right text-[#1E3E62]">
                          {totalServiceCalc.toLocaleString('vi-VN')} đ
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                )}
              </div>
            )}

            {/* Payment Summary */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end text-xs">
              <div className="w-80 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Tiền phòng lưu trú:</span>
                  <span>{(booking.totalRoomAmount || 0).toLocaleString('vi-VN')} đ</span>
                </div>
                {totalServiceCalc > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Tổng dịch vụ phát sinh ({serviceOrders.length} mục):</span>
                    <span>{totalServiceCalc.toLocaleString('vi-VN')} đ</span>
                  </div>
                )}
                {booking.surchargeAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Phụ thu nhận sớm / trả muộn:</span>
                    <span>{booking.surchargeAmount.toLocaleString('vi-VN')} đ</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Thuế giá trị gia tăng (VAT 8%):</span>
                  <span>{vatDisplay.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Tổng cộng (gồm 8% VAT):</span>
                  <span className="text-[#1E3E62]">{(booking.finalAmount || 0).toLocaleString('vi-VN')} đ</span>
                </div>
                {paidTotal > 0 && (
                  <div className="flex justify-between text-[11px] text-emerald-700 font-medium">
                    <span>Tổng đã thanh toán:</span>
                    <span>{paidTotal.toLocaleString('vi-VN')} đ</span>
                  </div>
                )}
                <div className="flex justify-between text-[11px] pt-1">
                  <span>Trạng thái thanh toán:</span>
                  <span className={`font-semibold ${booking.paymentStatus === 'PAID' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {booking.paymentStatus === 'PAID' ? 'ĐÃ THANH TOÁN ĐỦ' : 'THANH TOÁN TẠI KHÁCH SẠN'}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer stamp */}
            <div className="mt-8 pt-4 border-t border-dashed border-slate-300 flex items-center justify-between text-[10px] text-slate-400">
              <span>Chứng từ được xuất tự động bởi Hệ thống Quản lý THE LIEMS Hotel</span>
              <span>Ngày in: {new Date().toLocaleString('vi-VN')}</span>
            </div>
          </div>
        ) : (
          /* Automated Email Simulation View */
          <div className="p-6 bg-slate-50 text-slate-800 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Email Client Metadata */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-bold text-slate-900 text-sm">Hộp Thư Đến (Inbox) — Mô Phỏng Email Tự Động</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  ✓ Đã gửi tới hộp thư khách
                </span>
              </div>
              <div className="space-y-1 text-slate-600">
                <div><strong>Người gửi:</strong> THE LIEMS Hotel & Resort &lt;reservation@theliems.com&gt;</div>
                <div><strong>Người nhận:</strong> {booking.customerName} &lt;{booking.customerEmail}&gt;</div>
                <div>
                  <strong>Tiêu đề:</strong>{' '}
                  {isCheckoutInvoice
                    ? `[THE LIEMS] Hóa đơn điện tử hoàn tất lưu trú - Mã #${booking.bookingCode}`
                    : `[THE LIEMS] Xác nhận đặt phòng thành công - Mã #${booking.bookingCode}`}
                </div>
                <div><strong>Thời gian:</strong> Vừa xong (Hệ thống tự động kích hoạt)</div>
              </div>
            </div>

            {/* Email Body Template */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden text-xs">
              {/* Email Banner */}
              <div className="bg-[#0B192C] text-white p-6 text-center space-y-2">
                <div className="w-10 h-10 rounded-lg bg-[#C5A880] text-slate-950 flex items-center justify-center font-bold mx-auto">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white tracking-wider">THE LIEMS HOTEL & RESORT</h3>
                <p className="text-[10px] text-[#C5A880] uppercase tracking-widest">
                  {isCheckoutInvoice ? 'Hóa đơn điện tử chi tiết trả phòng' : 'Kính gửi xác nhận đặt phòng nghỉ dưỡng'}
                </p>
              </div>

              <div className="p-6 space-y-4 text-slate-700 leading-relaxed">
                <p>Kính chào Quý khách <strong>{booking.customerName}</strong>,</p>
                <p>
                  {isCheckoutInvoice
                    ? 'Cảm ơn Quý khách đã lưu trú tại THE LIEMS Hotel & Resort. Dưới đây là bản sao hóa đơn chi tiết tiền phòng và tất cả dịch vụ phát sinh Quý khách đã sử dụng:'
                    : 'Cảm ơn Quý khách đã tin tưởng và lựa chọn THE LIEMS Hotel & Resort cho kỳ nghỉ dưỡng sắp tới. Chúng tôi xin trân trọng gửi đến Quý khách thông tin chi tiết của đơn đặt phòng:'}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="font-semibold text-slate-600">Mã đặt phòng:</span>
                    <span className="font-mono font-bold text-[#1E3E62] text-sm">{booking.bookingCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Ngày nhận phòng (Check-in):</span>
                    <span className="font-bold text-slate-900">{formatDate(booking.checkInDate)} (từ 14:00)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Ngày trả phòng (Check-out):</span>
                    <span className="font-bold text-slate-900">{formatDate(booking.checkOutDate)} (trước 12:00)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hạng phòng:</span>
                    <span className="font-bold text-slate-900">
                      {booking.items?.map((i) => `${i.roomType?.name}${i.room?.roomNumber ? ` (P.${i.room.roomNumber})` : ''} ×${i.quantity}`).join(', ') || 'Hạng phòng tiêu chuẩn'}
                    </span>
                  </div>

                  {serviceOrders.length > 0 && (
                    <div className="pt-2 border-t border-slate-200 space-y-1">
                      <span className="font-semibold text-slate-700 block">Dịch vụ phát sinh đã sử dụng:</span>
                      {serviceOrders.map((so, idx) => (
                        <div key={so.id || idx} className="flex justify-between text-[11px] text-slate-600">
                          <span>
                            • {so.extraService?.name} (x{so.quantity} {so.extraService?.unit || ''})
                          </span>
                          <span className="font-semibold text-slate-800">
                            {(so.totalPrice || 0).toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-slate-900">
                    <span>Tổng thanh toán (gồm 8% VAT):</span>
                    <span className="text-emerald-700 text-sm">{(booking.finalAmount || 0).toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Phương thức thanh toán:</span>
                    <span className="font-bold text-slate-800">
                      {booking.paymentStatus === 'PAID' ? 'Đã thanh toán đầy đủ' : 'Thanh toán tại khách sạn khi nhận phòng'}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1.5">
                  <p className="font-bold text-xs">📍 Thông tin liên hệ & Hỗ trợ:</p>
                  <p>• <strong>Địa chỉ khách sạn:</strong> 331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM</p>
                  <p>• Hotline hỗ trợ 24/7: 1900 6868 - (0236) 3888 999 | Email: THELIEM@gmail.com</p>
                </div>

                <p className="text-center pt-2 text-slate-500 italic">
                  THE LIEMS Hotel & Resort rất hân hạnh được đón tiếp và phục vụ Quý khách!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
