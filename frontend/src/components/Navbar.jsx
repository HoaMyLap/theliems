import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Menu,
  X,
  User,
  LogOut,
  Calendar,
  Search,
  ShieldAlert,
  ChevronDown,
  Building2,
  Sparkles,
  Phone,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isStaff } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const navLinks = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Phòng & Giá', path: '/rooms' },
    { name: 'Ưu đãi', path: '/offers' },
    { name: 'Giới thiệu', path: '/about' },
    { name: 'Liên hệ', path: '/contact' },
    { name: 'Tra cứu đặt phòng', path: '/lookup' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0B192C]/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-[#C5A880] to-[#9A7B4F] flex items-center justify-center text-slate-900 shadow-md group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-wider text-[#FAF9F6] block leading-none">
                THE LIEMS
              </span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A880] font-medium block mt-1">
                Luxury Hotel & Resort
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors py-1 border-b-2 ${
                  isActive(link.path)
                    ? 'text-[#C5A880] border-[#C5A880]'
                    : 'text-slate-300 hover:text-white border-transparent'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Action buttons & User Menu */}
          <div className="hidden md:flex items-center gap-4">
            {isStaff && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1E3E62] hover:bg-[#254d7a] text-xs font-semibold text-[#C5A880] border border-[#C5A880]/30 transition-all shadow-sm"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Cổng Quản Trị</span>
              </Link>
            )}

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-sm font-medium transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-[#C5A880] text-slate-900 flex items-center justify-center font-bold text-xs">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-[120px] truncate text-slate-200">{user.fullName}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-2 z-50 text-sm animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-slate-800">
                      <p className="font-semibold text-white truncate">{user.fullName}</p>
                      <p className="text-xs text-[#C5A880] font-medium">{user.role}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <User className="w-4 h-4 text-[#C5A880]" />
                      <span>Hồ sơ & Đổi mật khẩu</span>
                    </Link>
                    <Link
                      to="/my-bookings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <Calendar className="w-4 h-4 text-[#C5A880]" />
                      <span>Lịch sử đặt phòng</span>
                    </Link>
                    {isStaff && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[#C5A880] hover:bg-slate-800"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Trang Lễ tân / Quản trị</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 text-rose-400 hover:bg-slate-800 hover:text-rose-300"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/rooms"
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#C5A880] to-[#B39366] hover:from-[#d6ba94] hover:to-[#C5A880] text-slate-950 font-semibold text-xs tracking-wider uppercase transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                >
                  Đặt phòng ngay
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${
                isActive(link.path)
                  ? 'bg-slate-800 text-[#C5A880]'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-800 flex flex-col gap-2">
            {isStaff && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1E3E62] text-[#C5A880] font-medium text-sm"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Vào Cổng Quản trị / Lễ tân</span>
              </Link>
            )}
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-slate-300"
                >
                  <User className="w-4 h-4 text-[#C5A880]" />
                  <span>Hồ sơ & Đổi mật khẩu</span>
                </Link>
                <Link
                  to="/my-bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-slate-300"
                >
                  <Calendar className="w-4 h-4 text-[#C5A880]" />
                  <span>Đơn đặt của tôi</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-rose-400"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất ({user.fullName})</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 text-sm text-slate-300 hover:text-white"
                >
                  Đăng nhập / Đăng ký
                </Link>
                <Link
                  to="/rooms"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-lg bg-[#C5A880] text-slate-900 font-bold text-sm uppercase tracking-wider"
                >
                  Đặt phòng ngay
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
