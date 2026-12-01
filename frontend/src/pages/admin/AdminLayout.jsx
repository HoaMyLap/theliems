import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  CalendarCheck,
  BedDouble,
  ConciergeBell,
  Sparkles,
  LogOut,
  Building2,
  Home,
  ShieldCheck,
  Layers,
  FileText,
  Users,
} from 'lucide-react';

export default function AdminLayout() {
  const { user, logout, isAdmin, isReceptionist } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    ...(isAdmin ? [{ name: 'Tổng quan & Báo cáo', path: '/admin', icon: LayoutDashboard }] : []),
    { name: 'Sơ đồ & Tình trạng phòng', path: '/admin/rooms-grid', icon: Layers },
    { name: 'Nghiệp vụ Check-in / Out', path: '/admin/reception-desk', icon: ConciergeBell },
    { name: 'Quản lý Đặt phòng', path: '/admin/bookings', icon: CalendarCheck },
    { name: 'Quản lý Dịch vụ phát sinh', path: '/admin/services', icon: Sparkles },
    ...(isAdmin ? [
      { name: 'Tài khoản & Phân quyền', path: '/admin/users', icon: Users },
    ] : []),
  ];

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-800">
      {/* Sidebar (Cố định theo chiều cao màn hình trên desktop) */}
      <aside className="w-full md:w-64 md:sticky md:top-0 md:h-screen md:overflow-y-auto bg-[#0B192C] text-white flex flex-col shrink-0 border-r border-slate-800 z-30">
        {/* Brand header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#C5A880] text-slate-900 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-wider block text-white">THE LIEMS</span>
              <span className="text-[9px] uppercase tracking-widest text-[#C5A880] block font-semibold">
                Cổng Quản Trị Khách Sạn
              </span>
            </div>
          </Link>
        </div>

        {/* User Role Card */}
        <div className="p-4 mx-4 my-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <p className="text-xs font-semibold text-white truncate">{user?.fullName}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              isAdmin ? 'bg-purple-900/60 text-purple-300 border border-purple-700' : 'bg-blue-900/60 text-blue-300 border border-blue-700'
            }`}>
              {isAdmin ? 'Quản trị viên (ADMIN)' : 'Nhân viên Lễ tân (RECEPTION)'}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-1.5 text-xs font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                  active
                    ? 'bg-[#C5A880] text-slate-950 font-bold shadow-md'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-slate-950' : 'text-[#C5A880]'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-800 space-y-2 text-xs">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Xem Website Khách hàng</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
