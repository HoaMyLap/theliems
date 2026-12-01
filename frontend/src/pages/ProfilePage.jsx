import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Phone,
  Mail,
  Shield,
  Award,
  CalendarCheck,
  CreditCard,
  Lock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function ProfilePage() {
  const { user: authUser, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form info
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [updatingInfo, setUpdatingInfo] = useState(false);
  const [infoMsg, setInfoMsg] = useState(null);
  const [infoErr, setInfoErr] = useState(null);

  // Form password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPass, setUpdatingPass] = useState(false);
  const [passMsg, setPassMsg] = useState(null);
  const [passErr, setPassErr] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      const data = res.data.data;
      setProfile(data);
      setFullName(data.fullName || '');
      setPhone(data.phone || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setUpdatingInfo(true);
    setInfoMsg(null);
    setInfoErr(null);

    try {
      const res = await api.put('/users/profile', {
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      setInfoMsg('Cập nhật thông tin cá nhân thành công!');
      fetchProfile();
    } catch (err) {
      setInfoErr(err.message || 'Lỗi cập nhật thông tin.');
    } finally {
      setUpdatingInfo(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setUpdatingPass(true);
    setPassMsg(null);
    setPassErr(null);

    if (newPassword !== confirmPassword) {
      setPassErr('Mật khẩu xác nhận không trùng khớp.');
      setUpdatingPass(false);
      return;
    }

    try {
      await api.put('/users/profile', {
        currentPassword,
        newPassword,
      });
      setPassMsg('Đổi mật khẩu thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassErr(err.message || 'Lỗi đổi mật khẩu.');
    } finally {
      setUpdatingPass(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
        <div className="w-12 h-12 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-20">
      {/* Hero Header */}
      <div className="bg-[#0B192C] text-white py-12 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C5A880] to-[#9A7B4F] text-slate-900 flex items-center justify-center font-serif text-2xl font-bold shadow-lg">
                {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
                  Hồ sơ thành viên
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold">
                  {profile?.fullName || 'Khách hàng'}
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Gia nhập: {new Date(profile?.createdAt || Date.now()).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </div>

            <Link
              to="/my-bookings"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <CalendarCheck className="w-4 h-4 text-[#C5A880]" />
              <span>Lịch sử đặt phòng của tôi</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-70" />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Col Left: Loyalty Tier Card & Stats */}
          <div className="space-y-6">
            {/* Loyalty Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#1E3E62] to-[#0B192C] text-white shadow-xl relative overflow-hidden space-y-5 border border-slate-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#C5A880]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A880]">
                    Hạng Hội Viên
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-[#C5A880] animate-pulse" />
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-white">
                  {profile?.membershipTier || 'Thành viên'}
                </h3>
                <p className="text-[11px] text-slate-300 mt-1">
                  Đặc quyền: Giảm 5% dịch vụ, ưu tiên check-in sớm khi còn phòng.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Điểm thưởng</span>
                  <span className="font-bold text-lg text-[#C5A880]">{profile?.loyaltyPoints || 0} pts</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Tổng chi tiêu</span>
                  <span className="font-bold text-sm text-white">
                    {(profile?.totalSpent || 0).toLocaleString('vi-VN')} đ
                  </span>
                </div>
              </div>
            </div>

            {/* Quick summary stats */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <h4 className="font-serif font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
                Thông tin tài khoản
              </h4>
              <div className="space-y-2 text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Email:</span>
                  <span className="font-mono font-semibold text-slate-900">{profile?.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Số điện thoại:</span>
                  <span className="font-semibold text-slate-900">{profile?.phone || 'Chưa cập nhật'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Vai trò:</span>
                  <span className="font-bold text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                    {profile?.role}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Số chuyến đã đi:</span>
                  <span className="font-bold text-[#1E3E62]">{profile?.totalBookings || 0} kỳ nghỉ</span>
                </div>
              </div>
            </div>
          </div>

          {/* Col Right: Forms for updating Info & Password */}
          <div className="lg:col-span-2 space-y-8">
            {/* Form 1: Update info */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-[#C5A880]" />
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Cập Nhật Thông Tin Cá Nhân
                </h3>
              </div>

              {infoMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {infoErr && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{infoErr}</span>
                </div>
              )}

              <form onSubmit={handleUpdateInfo} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912345678"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Địa chỉ Email (Cố định đăng nhập)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profile?.email || ''}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Email dùng để nhận thông báo đặt phòng và không thể thay đổi.</span>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={updatingInfo}
                    className="px-6 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-bold transition-all disabled:opacity-50"
                  >
                    {updatingInfo ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                  </button>
                </div>
              </form>
            </div>

            {/* Form 2: Change password */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#C5A880]" />
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Đổi Mật Khẩu Đăng Nhập
                </h3>
              </div>

              {passMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{passMsg}</span>
                </div>
              )}

              {passErr && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passErr}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Mật khẩu hiện tại <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Nhập mật khẩu đang dùng"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Mật khẩu mới <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={updatingPass}
                    className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition-all disabled:opacity-50"
                  >
                    {updatingPass ? 'Đang cập nhật...' : 'Cập Nhật Mật Khẩu'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
