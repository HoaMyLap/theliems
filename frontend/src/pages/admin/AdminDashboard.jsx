import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import {
  TrendingUp,
  DollarSign,
  CalendarCheck,
  BedDouble,
  Percent,
  Layers,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await api.get('/reports/dashboard');
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const handleExportKPI = () => {
    if (!stats) return;
    const rows = [
      ['BÁO CÁO TỔNG QUAN HOẠT ĐỘNG KINH DOANH - THE LIEMS HOTEL & RESORT'],
      [`Thời gian xuất: ${new Date().toLocaleString('vi-VN')}`],
      [''],
      ['Chỉ số kinh doanh', 'Giá trị'],
      ['Doanh thu thực thu', `${stats.totalActualRevenue} VNĐ`],
      ['Tổng giá trị đơn đặt', `${stats.totalEstimatedRevenue} VNĐ`],
      ['Tổng số đơn đặt phòng', stats.totalBookings],
      ['Tổng số phòng vật lý', stats.totalRooms],
      ['Công suất phòng hiện tại', `${stats.occupancyRate}%`],
      ['Phòng đang có khách (Occupied)', stats.occupiedRooms],
      ['Phòng sẵn sàng đón khách (Ready)', stats.readyRooms],
      ['Phòng cần dọn dẹp (Cleaning)', stats.cleaningRooms],
      ['Phòng đang bảo trì (Maintenance)', stats.maintenanceRooms],
    ];

    const csvContent = '\uFEFF' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Bao_cao_KPI_THE_LIEMS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Báo Cáo Tổng Quan Hoạt Động Khách Sạn
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dữ liệu thống kê doanh thu thực thu, công suất phòng và các chỉ số kinh doanh cốt lõi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportKPI}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Xuất Báo Cáo Excel</span>
          </button>
          <Link
            to="/admin/reception-desk"
            className="px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
          >
            <span>Bàn Lễ Tân Check-in</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
          </Link>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Actual Revenue */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Doanh Thu Thực Thu</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-slate-900">
            {stats.totalActualRevenue.toLocaleString('vi-VN')} đ
          </div>
          <span className="text-[11px] text-emerald-700 font-medium block">
            ✓ Đã quyết toán qua cổng & quầy
          </span>
        </div>

        {/* Metric 2: Estimated Total Value */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Tổng Giá Trị Đặt</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-slate-900">
            {stats.totalEstimatedRevenue.toLocaleString('vi-VN')} đ
          </div>
          <span className="text-[11px] text-slate-400 block">
            Gồm các đơn đã xác nhận & lưu trú
          </span>
        </div>

        {/* Metric 3: Total Bookings */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Tổng Số Đơn Đặt</span>
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-slate-900">
            {stats.totalBookings} đơn
          </div>
          <span className="text-[11px] text-slate-400 block">
            {stats.bookingsByStatus?.CHECKED_IN || 0} phòng đang có khách ở
          </span>
        </div>

        {/* Metric 4: Occupancy Rate */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Công Suất Phòng</span>
            <div className="w-8 h-8 rounded-lg bg-[#C5A880]/20 text-[#1E3E62] flex items-center justify-center font-bold">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-slate-900">
            {stats.occupancyRate}%
          </div>
          <span className="text-[11px] text-slate-400 block">
            {stats.occupiedRooms} / {stats.totalRooms} phòng đang sử dụng
          </span>
        </div>
      </div>

      {/* Room Status Breakdown Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#C5A880]" />
            <h3 className="font-serif font-bold text-base text-slate-900">
              Trạng Thái Buồng Phòng Vận Hành
            </h3>
          </div>
          <Link
            to="/admin/rooms-grid"
            className="text-xs font-semibold text-[#1E3E62] hover:underline"
          >
            Xem chi tiết sơ đồ tầng →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-emerald-800 font-bold text-2xl block">{stats.readyRooms}</span>
            <span className="text-emerald-700 text-xs font-semibold uppercase tracking-wider">Sẵn sàng (Ready)</span>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-amber-800 font-bold text-2xl block">{stats.cleaningRooms}</span>
            <span className="text-amber-700 text-xs font-semibold uppercase tracking-wider">Cần dọn dẹp (Cleaning)</span>
          </div>

          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
            <span className="text-rose-800 font-bold text-2xl block">{stats.occupiedRooms}</span>
            <span className="text-rose-700 text-xs font-semibold uppercase tracking-wider">Đang có khách (Occupied)</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-100 border border-slate-300">
            <span className="text-slate-800 font-bold text-2xl block">{stats.maintenanceRooms}</span>
            <span className="text-slate-600 text-xs font-semibold uppercase tracking-wider">Đang bảo trì</span>
          </div>
        </div>
      </div>

      {/* Popular Room Types & Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Popular Room Types */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
            Top Hạng Phòng Được Đặt Nhiều Nhất
          </h3>
          <div className="space-y-3">
            {stats.popularRoomTypes?.map((rt, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#0B192C] text-white flex items-center justify-center font-bold text-[11px]">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">{rt.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-emerald-700">{rt.bookedQuantity} lượt đặt</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operating Guidelines */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
            Ghi Chú Vận Hành Lễ Tân
          </h3>
          <ul className="space-y-3 text-xs text-slate-600">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] mt-1.5 shrink-0" />
              <span>
                <strong>Quy trình Check-in:</strong> Chỉ gán phòng khi phòng đang ở trạng thái <code>READY</code>. Khi gán xong, trạng thái tự động chuyển sang <code>OCCUPIED</code>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] mt-1.5 shrink-0" />
              <span>
                <strong>Dịch vụ phát sinh:</strong> Lễ tân có thể ghi thêm các dịch vụ (buffet, giặt ủi, spa...) trực tiếp vào hóa đơn của phòng đang lưu trú.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] mt-1.5 shrink-0" />
              <span>
                <strong>Quy trình Check-out:</strong> Sau khi trả phòng, phòng sẽ tự động chuyển sang trạng thái <code>CLEANING</code> để bộ phận buồng phòng dọn dẹp.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
