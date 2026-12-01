import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import {
  Sparkles,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Search,
  X,
  ClipboardList,
  PlusCircle,
  Minus,
} from 'lucide-react';

export default function ServiceManagement() {
  const [activeTab, setActiveTab] = useState('CATALOG'); // 'CATALOG' | 'ORDERS'
  const [services, setServices] = useState([]);
  const [serviceOrders, setServiceOrders] = useState([]);
  const [checkedInBookings, setCheckedInBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Catalog Add / Edit modal state
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('lần');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Catalog Delete modal state
  const [deletingService, setDeletingService] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Quick Add Service Order form (Tab 2)
  const [orderBookingId, setOrderBookingId] = useState('');
  const [orderServiceId, setOrderServiceId] = useState('');
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [addingOrder, setAddingOrder] = useState(false);

  // Page notifications
  const [msg, setMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [servicesRes, ordersRes, bookingsRes] = await Promise.all([
        api.get('/services'),
        api.get('/services/orders'),
        api.get('/bookings', { params: { status: 'CHECKED_IN' } }),
      ]);
      setServices(servicesRes.data.data || []);
      setServiceOrders(ordersRes.data.data || []);
      setCheckedInBookings(bookingsRes.data.data || []);
    } catch (err) {
      console.error(err);
      setErrorMsg('Không thể tải dữ liệu dịch vụ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const showNotice = (text, isError = false) => {
    if (isError) {
      setErrorMsg(text);
      setMsg(null);
    } else {
      setMsg(text);
      setErrorMsg(null);
    }
  };

  const openAddModal = () => {
    setEditingService(null);
    setModalError(null);
    setName('');
    setUnit('lần');
    setPrice('');
    setDescription('');
    setShowModal(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setModalError(null);
    setName(service.name || '');
    setUnit(service.unit || 'lần');
    setPrice(service.price !== undefined ? String(service.price) : '');
    setDescription(service.description || '');
    setShowModal(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!name.trim()) {
      setModalError('Vui lòng nhập tên dịch vụ.');
      return;
    }
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setModalError('Đơn giá phải là số hợp lệ không âm.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        unit: unit.trim() || 'lần',
        price: parsedPrice,
        description: description.trim(),
      };

      if (editingService) {
        const res = await api.put(`/services/${editingService.id}`, payload);
        showNotice(res.data.message || 'Cập nhật dịch vụ phụ thành công!');
      } else {
        const res = await api.post('/services', payload);
        showNotice(res.data.message || 'Thêm dịch vụ phụ mới thành công!');
      }

      setShowModal(false);
      setEditingService(null);
      fetchAllData();
    } catch (err) {
      setModalError(err.message || 'Lỗi lưu dịch vụ.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingService) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/services/${deletingService.id}`);
      showNotice(res.data.message || `Đã xóa dịch vụ "${deletingService.name}" thành công!`);
      setDeletingService(null);
      fetchAllData();
    } catch (err) {
      showNotice(err.message || 'Không thể xóa dịch vụ này.', true);
      setDeletingService(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickAddOrder = async (e) => {
    e.preventDefault();
    if (!orderBookingId || !orderServiceId) return;
    setAddingOrder(true);
    try {
      const res = await api.post(`/services/booking/${orderBookingId}`, {
        extraServiceId: orderServiceId,
        quantity: orderQuantity,
      });
      showNotice(res.data.message || 'Ghi nhận dịch vụ phát sinh thành công!');
      setOrderServiceId('');
      setOrderQuantity(1);
      fetchAllData();
    } catch (err) {
      showNotice(err.message || 'Không thể ghi nhận dịch vụ phát sinh.', true);
    } finally {
      setAddingOrder(false);
    }
  };

  const handleUpdateOrderQty = async (order, delta) => {
    const newQty = order.quantity + delta;
    if (newQty < 1) return;
    try {
      const res = await api.put(`/services/orders/${order.id}`, { quantity: newQty });
      showNotice(res.data.message || 'Đã cập nhật số lượng dịch vụ!');
      fetchAllData();
    } catch (err) {
      showNotice(err.message || 'Không thể cập nhật số lượng.', true);
    }
  };

  const handleDeleteOrder = async (order) => {
    try {
      const res = await api.delete(`/services/orders/${order.id}`);
      showNotice(res.data.message || 'Đã xóa dịch vụ phát sinh khỏi hóa đơn phòng!');
      fetchAllData();
    } catch (err) {
      showNotice(err.message || 'Không thể xóa dịch vụ phát sinh này.', true);
    }
  };

  const filteredServices = services.filter((s) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.unit?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q)
    );
  });

  const filteredOrders = serviceOrders.filter((o) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    const roomNums = o.booking?.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(' ') || '';
    return (
      o.extraService?.name?.toLowerCase().includes(q) ||
      o.booking?.bookingCode?.toLowerCase().includes(q) ||
      o.booking?.customerName?.toLowerCase().includes(q) ||
      roomNums.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Quản Lý Dịch Vụ Phụ & Dịch Vụ Phát Sinh
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Nhân viên Lễ tân và Quản trị viên có thể cấu hình bảng giá danh mục và theo dõi, chỉnh sửa chi tiết dịch vụ phát sinh theo từng phòng.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-semibold shadow-sm transition-all"
        >
          <Plus className="w-4 h-4 text-[#C5A880]" />
          <span>Thêm Dịch Vụ Mới</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('CATALOG')}
          className={`pb-3 px-2 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'CATALOG'
              ? 'border-[#0B192C] text-[#0B192C]'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>1. Danh Mục & Bảng Giá Dịch Vụ ({services.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ORDERS')}
          className={`pb-3 px-2 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'ORDERS'
              ? 'border-[#0B192C] text-[#0B192C]'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>2. Quản Lý Dịch Vụ Phát Sinh Theo Phòng ({serviceOrders.length})</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
          <button onClick={() => setMsg(null)} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-600 hover:text-rose-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              activeTab === 'CATALOG'
                ? 'Tìm theo tên dịch vụ, đơn vị tính hoặc mô tả...'
                : 'Tìm theo mã đơn, tên khách, số phòng hoặc tên dịch vụ...'
            }
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
          />
        </div>
        <span className="text-slate-500 font-medium">
          {activeTab === 'CATALOG' ? (
            <>Hiển thị <strong>{filteredServices.length}</strong> / {services.length} dịch vụ đang kinh doanh</>
          ) : (
            <>Hiển thị <strong>{filteredOrders.length}</strong> / {serviceOrders.length} lượt dịch vụ phát sinh</>
          )}
        </span>
      </div>

      {/* TAB 1: SERVICE CATALOG */}
      {activeTab === 'CATALOG' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-x-auto">
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-9 h-9 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              Không tìm thấy dịch vụ nào phù hợp.
            </div>
          ) : (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Tên Dịch Vụ</th>
                  <th className="py-3.5 px-4">Đơn Vị Tính</th>
                  <th className="py-3.5 px-4 text-right">Đơn Giá</th>
                  <th className="py-3.5 px-4">Mô Tả Chi Tiết</th>
                  <th className="py-3.5 px-4 text-center">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-center">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredServices.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                      {s.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {s.unit}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#1E3E62] text-sm">
                      {s.price.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs">
                      {s.description || 'Chưa có mô tả'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Đang kinh doanh
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-semibold transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingService(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white font-semibold transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 2: INCIDENTAL SERVICE ORDERS BY ROOM */}
      {activeTab === 'ORDERS' && (
        <div className="space-y-6">
          {/* Quick add service order bar */}
          <form
            onSubmit={handleQuickAddOrder}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs"
          >
            <h3 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[#C5A880]" />
              <span>Ghi Nhận Nhanh Dịch Vụ Phát Sinh Cho Phòng Đang Lưu Trú</span>
            </h3>

            {checkedInBookings.length === 0 ? (
              <p className="text-slate-500 italic">
                Hiện chưa có phòng nào ở trạng thái đang lưu trú (Checked-in) để ghi nhận dịch vụ phát sinh.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Phòng / Khách đang ở</label>
                  <select
                    required
                    value={orderBookingId}
                    onChange={(e) => setOrderBookingId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
                  >
                    <option value="">-- Chọn phòng đang lưu trú --</option>
                    {checkedInBookings.map((b) => {
                      const roomsText = b.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(', ') || 'Chưa gán';
                      return (
                        <option key={b.id} value={b.id}>
                          P.{roomsText} — {b.customerName} ({b.bookingCode})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Dịch vụ sử dụng</label>
                  <select
                    required
                    value={orderServiceId}
                    onChange={(e) => setOrderServiceId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
                  >
                    <option value="">-- Chọn dịch vụ --</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.price.toLocaleString('vi-VN')} đ / {s.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Số lượng</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={orderQuantity}
                    onChange={(e) => setOrderQuantity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addingOrder}
                  className="py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Plus className="w-4 h-4 text-[#C5A880]" />
                  <span>{addingOrder ? 'Đang ghi...' : 'Ghi vào hóa đơn'}</span>
                </button>
              </div>
            )}
          </form>

          {/* Service Orders Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-x-auto">
            {loading ? (
              <div className="h-48 flex items-center justify-center">
                <div className="w-9 h-9 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500">
                Chưa có dịch vụ phát sinh nào được ghi nhận.
              </div>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Phòng / Mã Đơn</th>
                    <th className="py-3.5 px-4">Khách Hàng</th>
                    <th className="py-3.5 px-4">Tên Dịch Vụ</th>
                    <th className="py-3.5 px-4 text-center">Số Lượng</th>
                    <th className="py-3.5 px-4 text-right">Đơn Giá</th>
                    <th className="py-3.5 px-4 text-right">Thành Tiền</th>
                    <th className="py-3.5 px-4">Người Ghi / Thời Gian</th>
                    <th className="py-3.5 px-4 text-center">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o) => {
                    const roomNums = o.booking?.items?.map((i) => i.room?.roomNumber).filter(Boolean).join(', ');
                    const canModify = o.booking?.status === 'CHECKED_IN';
                    return (
                      <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-bold text-slate-900 block">
                            {roomNums ? `Phòng ${roomNums}` : 'Chưa gán phòng'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">{o.booking?.bookingCode}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{o.booking?.customerName}</span>
                          <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            canModify ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {canModify ? 'Đang lưu trú' : 'Đã trả phòng'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {o.extraService?.name}
                          <span className="text-[10px] text-slate-400 font-normal block">
                            Đơn vị: {o.extraService?.unit || 'lần'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {canModify && (
                              <button
                                type="button"
                                onClick={() => handleUpdateOrderQty(o, -1)}
                                disabled={o.quantity <= 1}
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-40"
                                title="Giảm số lượng"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                            )}
                            <span className="font-bold text-slate-900 w-6 text-center">{o.quantity}</span>
                            {canModify && (
                              <button
                                type="button"
                                onClick={() => handleUpdateOrderQty(o, 1)}
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                                title="Tăng số lượng"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-600">
                          {(o.unitPrice || 0).toLocaleString('vi-VN')} đ
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-[#1E3E62]">
                          {(o.totalPrice || 0).toLocaleString('vi-VN')} đ
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-slate-500">
                          <span className="block">{o.recordedBy || 'Lễ tân'}</span>
                          <span>{o.orderedAt ? new Date(o.orderedAt).toLocaleString('vi-VN') : ''}</span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {canModify ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(o)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white font-semibold transition-colors"
                              title="Xóa khỏi hóa đơn phòng"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">Đã chốt bill</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="bg-[#0B192C] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-[#C5A880]" />
                <h3 className="font-serif text-lg font-bold">
                  {editingService ? 'Chỉnh Sửa Dịch Vụ Phụ' : 'Thêm Dịch Vụ Phụ Mới'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="p-6 space-y-3.5 text-xs">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Tên dịch vụ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Nước suối khoáng cao cấp"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Đơn vị tính <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="chai, suất, chuyến..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Đơn giá (VNĐ) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="50000"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Mô tả dịch vụ</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả tiêu chuẩn phục vụ..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0B192C] text-white font-semibold hover:bg-[#1E3E62] disabled:opacity-50"
                >
                  {saving ? 'Đang lưu...' : editingService ? 'Lưu thay đổi' : 'Lưu dịch vụ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Service Confirmation Modal */}
      {deletingService && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                <h3 className="font-serif text-lg font-bold">Xác Nhận Xóa Dịch Vụ</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeletingService(null)}
                className="text-rose-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-slate-700">
              <p className="text-sm">
                Bạn có chắc chắn muốn xóa dịch vụ <strong>{deletingService.name}</strong> ({deletingService.price.toLocaleString('vi-VN')} đ / {deletingService.unit}) khỏi danh mục?
              </p>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                Lưu ý: Nếu dịch vụ đã từng phát sinh trong hóa đơn cũ, hệ thống sẽ tự động ẩn khỏi danh mục kinh doanh để bảo toàn số liệu kế toán.
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingService(null)}
                  disabled={deleting}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-50"
                >
                  {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
