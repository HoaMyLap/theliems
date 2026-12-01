import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import {
  Users,
  UserPlus,
  Shield,
  UserCheck,
  Search,
  CheckCircle,
  AlertCircle,
  Trash2,
  KeyRound,
  Filter,
} from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  // Modal tạo người dùng
  const [showAddModal, setShowAddModal] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('RECEPTIONIST');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', {
        params: {
          search: search || undefined,
          role: roleFilter !== 'ALL' ? roleFilter : undefined,
        },
      });
      setUsers(res.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Không thể tải danh sách tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMsg(null);

    try {
      await api.post('/users', {
        fullName,
        email,
        phone,
        password,
        role,
      });
      setMsg(`Tạo tài khoản ${fullName} thành công!`);
      setShowAddModal(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setRole('RECEPTIONIST');
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Lỗi khi tạo tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    if (!window.confirm(`Xác nhận đổi vai trò người dùng này sang ${newRole}?`)) return;
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      setMsg('Cập nhật vai trò thành công!');
      fetchUsers();
    } catch (err) {
      alert(err.message || 'Lỗi cập nhật vai trò.');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài khoản ${userName}? Thao tác này không thể hoàn tác!`)) return;
    try {
      await api.delete(`/users/${userId}`);
      setMsg(`Đã xóa tài khoản ${userName} thành công!`);
      fetchUsers();
    } catch (err) {
      alert(err.message || 'Lỗi khi xóa tài khoản.');
    }
  };

  const getRoleBadge = (r) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'RECEPTIONIST':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CUSTOMER':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getRoleLabel = (r) => {
    switch (r) {
      case 'ADMIN': return 'Quản trị viên (Admin)';
      case 'RECEPTIONIST': return 'Lễ tân (Receptionist)';
      case 'CUSTOMER': return 'Khách hàng (Customer)';
      default: return r;
    }
  };

  // Stats
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const recCount = users.filter((u) => u.role === 'RECEPTIONIST').length;
  const cusCount = users.filter((u) => u.role === 'CUSTOMER').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Quản Lý Tài Khoản & Phân Quyền Hệ Thống
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản trị danh sách người dùng, cấp quyền tài khoản Lễ tân và Khách hàng trên toàn hệ thống.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-semibold shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4 text-[#C5A880]" />
          <span>Thêm Tài Khoản Mới</span>
        </button>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Tổng Tài Khoản</span>
          <span className="font-serif text-2xl font-bold text-slate-900 block mt-1">{totalUsers}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] text-purple-600 font-semibold uppercase tracking-wider block">Quản Trị Viên (Admin)</span>
          <span className="font-serif text-2xl font-bold text-purple-900 block mt-1">{adminCount}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider block">Lễ Tân (Reception)</span>
          <span className="font-serif text-2xl font-bold text-blue-900 block mt-1">{recCount}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider block">Khách Hàng (Customer)</span>
          <span className="font-serif text-2xl font-bold text-emerald-900 block mt-1">{cusCount}</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo họ tên, email hoặc số điện thoại..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-[#C5A880]"
          />
        </form>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">Lọc vai trò:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#C5A880]"
          >
            <option value="ALL">Tất cả ({totalUsers})</option>
            <option value="ADMIN">Quản trị viên (Admin)</option>
            <option value="RECEPTIONIST">Lễ tân (Receptionist)</option>
            <option value="CUSTOMER">Khách hàng (Customer)</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Không tìm thấy người dùng nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Họ và Tên</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Số Điện Thoại</th>
                  <th className="py-3 px-4">Vai Trò</th>
                  <th className="py-3 px-4 text-center">Số Đơn Đặt</th>
                  <th className="py-3 px-4">Ngày Tạo</th>
                  <th className="py-3 px-4 text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {u.fullName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {u.email}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {u.phone || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleChangeRole(u.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${getRoleBadge(u.role)}`}
                      >
                        <option value="CUSTOMER">Khách hàng (CUSTOMER)</option>
                        <option value="RECEPTIONIST">Lễ tân (RECEPTIONIST)</option>
                        <option value="ADMIN">Quản trị viên (ADMIN)</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                      {u.totalBookings || 0}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id, u.fullName)}
                        title="Xóa tài khoản"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Thêm người dùng mới */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#C5A880]" />
                <span>Thêm Tài Khoản Mới</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Lê Thị Hồng"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Địa chỉ Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hong.le@theliems.com"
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
                  placeholder="0901234567"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Mật khẩu khởi tạo <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Vai trò phân quyền <span className="text-rose-500">*</span>
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold focus:outline-none focus:border-[#C5A880]"
                >
                  <option value="RECEPTIONIST">Nhân viên Lễ tân (Receptionist)</option>
                  <option value="ADMIN">Quản trị viên (Admin)</option>
                  <option value="CUSTOMER">Khách hàng thành viên (Customer)</option>
                </select>
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold text-slate-600 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-bold transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Đang tạo...' : 'Tạo Tài Khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
