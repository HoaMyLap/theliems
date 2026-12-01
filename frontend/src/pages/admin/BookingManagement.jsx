import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import ReceiptModal from '../../components/ReceiptModal';
import {
  CalendarCheck,
  Search,
  Printer,
  XCircle,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  FileSpreadsheet,
} from 'lucide-react';

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [msg, setMsg] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await api.get('/bookings', { params });
      setBookings(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleExportExcel = () => {
    if (!bookings || bookings.length === 0) {
      alert('Không có dữ liệu đơn đặt phòng để xuất file.');
      return;
    }

    const headers = [
      'Mã Đơn',
      'Khách Hàng',
      'Số Điện Thoại',
      'Email',
      'Hạng Phòng',
      'Ngày Nhận (Check-in)',
      'Ngày Trả (Check-out)',
      'Tiền Phòng (VNĐ)',
      'Tiền Dịch Vụ (VNĐ)',
      'Thuế VAT 8% (VNĐ)',
      'Phụ Thu (VNĐ)',
      'Tổng Thanh Toán (VNĐ)',
      'Trạng Thái Đơn',
      'Trạng Thái Thanh Toán',
      'Phương Thức Thanh Toán',
      'Ngày Đặt',
    ];

    const rows = bookings.map((b) => [
      `"${b.bookingCode || ''}"`,
      `"${(b.customerName || '').replace(/"/g, '""')}"`,
      `"${b.customerPhone || ''}"`,
      `"${b.customerEmail || ''}"`,
      `"${b.items?.map((i) => i.roomType?.name || '').join('; ') || ''}"`,
      `"${b.checkInDate ? new Date(b.checkInDate).toLocaleDateString('vi-VN') : ''}"`,
      `"${b.checkOutDate ? new Date(b.checkOutDate).toLocaleDateString('vi-VN') : ''}"`,
      b.totalRoomAmount || 0,
      b.totalServiceAmount || 0,
      b.vatAmount || 0,
      b.surchargeAmount || 0,
      b.finalAmount || 0,
      `"${b.status || ''}"`,
      `"${b.paymentStatus || ''}"`,
      `"${b.payments?.[0]?.paymentMethod || 'HOTEL_PAY'}"`,
      `"${b.createdAt ? new Date(b.createdAt).toLocaleString('vi-VN') : ''}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Bao_cao_don_dat_phong_THE_LIEMS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Chờ duyệt</span>;
      case 'CONFIRMED':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">Đã xác nhận</span>;
      case 'CHECKED_IN':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Đang lưu trú</span>;
      case 'CHECKED_OUT':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">Đã hoàn tất</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">Đã hủy</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Quản Lý Tất Cả Đơn Đặt Phòng
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Theo dõi, tra cứu mã đơn hàng, xem chi tiết hóa đơn và trạng thái thanh toán.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-all"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Xuất Excel / CSV</span>
          </button>
          <button
            onClick={fetchBookings}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Làm mới danh sách</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { label: 'Tất cả', val: '' },
            { label: 'Chờ duyệt', val: 'PENDING' },
            { label: 'Đã xác nhận', val: 'CONFIRMED' },
            { label: 'Đang lưu trú', val: 'CHECKED_IN' },
            { label: 'Đã trả phòng', val: 'CHECKED_OUT' },
            { label: 'Đã hủy', val: 'CANCELLED' },
          ].map((tab) => (
            <button
              key={tab.val}
              onClick={() => setStatusFilter(tab.val)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                statusFilter === tab.val
                  ? 'bg-[#0B192C] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã, tên, SĐT..."
            className="p-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-[#C5A880] w-60"
          />
          <button
            type="submit"
            className="p-2 rounded-xl bg-[#0B192C] text-white hover:bg-[#1E3E62] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Mã Đặt Phòng</th>
                <th className="py-3.5 px-4">Khách Hàng</th>
                <th className="py-3.5 px-4">Loại Phòng & Số Phòng</th>
                <th className="py-3.5 px-4">Lịch Lưu Trú</th>
                <th className="py-3.5 px-4 text-right">Tổng Tiền</th>
                <th className="py-3.5 px-4 text-center">Trạng Thái</th>
                <th className="py-3.5 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Đang tải danh sách đặt phòng...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Không tìm thấy đơn đặt phòng nào.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {b.bookingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{b.customerName}</span>
                      <span className="text-[11px] text-slate-500">{b.customerPhone}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {b.items?.map((item) => (
                        <div key={item.id}>
                          <span className="font-medium text-slate-800">{item.roomType?.name} (x{item.quantity})</span>
                          {item.room && (
                            <span className="ml-1.5 px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              P.{item.room.roomNumber}
                            </span>
                          )}
                        </div>
                      ))}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {new Date(b.checkInDate).toLocaleDateString('vi-VN')} → {new Date(b.checkOutDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                      {b.finalAmount.toLocaleString('vi-VN')} đ
                      <span className={`block text-[10px] ${b.paymentStatus === 'PAID' ? 'text-emerald-700 font-semibold' : 'text-amber-700'}`}>
                        {b.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {getStatusBadge(b.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-slate-500" />
                        <span>Phiếu</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
