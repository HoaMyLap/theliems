import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  X,
  BedDouble,
} from 'lucide-react';

const FLOOR_TAB_GROUPS = [
  {
    id: 'TAB_1_3',
    title: 'Khu Tầng 1 – 3',
    subtitle: 'Standard King Room',
    matchFloor: (floor) => floor >= 1 && floor <= 3,
  },
  {
    id: 'TAB_4_6',
    title: 'Khu Tầng 4 – 6',
    subtitle: 'Deluxe City View',
    matchFloor: (floor) => floor >= 4 && floor <= 6,
  },
  {
    id: 'TAB_7_9',
    title: 'Khu Tầng 7 – 9',
    subtitle: 'Executive & Villa',
    matchFloor: (floor) => floor >= 7 && floor <= 9,
  },
  {
    id: 'TAB_10',
    title: 'Khu Tầng 10+',
    subtitle: 'Penthouse VIP',
    matchFloor: (floor) => floor >= 10,
  },
  {
    id: 'ALL',
    title: 'Toàn Bộ Tòa Nhà',
    subtitle: 'Tất cả các Tầng Khách Sạn',
    matchFloor: () => true,
  },
];

export default function RoomGrid() {
  const { isAdmin } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [msg, setMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [activeTabGroup, setActiveTabGroup] = useState('TAB_1_3');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Add / Edit room modal state
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    floor: 1,
    roomTypeId: '',
    operationalStatus: 'READY',
    notes: '',
  });
  const [modalError, setModalError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Delete confirmation modal state
  const [deletingRoom, setDeletingRoom] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [roomsRes, typesRes] = await Promise.all([
        api.get('/rooms/physical'),
        api.get('/rooms/types'),
      ]);
      setRooms(roomsRes.data.data || []);
      setRoomTypes(typesRes.data.data || []);
    } catch (err) {
      console.error(err);
      setErrorMsg('Không thể tải dữ liệu buồng phòng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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

  const handleStatusChange = async (roomId, newStatus) => {
    setUpdatingId(roomId);
    setMsg(null);
    setErrorMsg(null);
    try {
      await api.put(`/rooms/physical/${roomId}/status`, { operationalStatus: newStatus });
      showNotice('Cập nhật trạng thái phòng thành công!');
      fetchData();
    } catch (err) {
      showNotice(err.message || 'Lỗi cập nhật trạng thái phòng.', true);
    } finally {
      setUpdatingId(null);
    }
  };

  const openAddModal = () => {
    setEditingRoom(null);
    setModalError(null);
    const defaultFloor =
      activeTabGroup === 'TAB_4_6'
        ? 4
        : activeTabGroup === 'TAB_7_9'
        ? 7
        : activeTabGroup === 'TAB_10'
        ? 10
        : 1;
    setFormData({
      roomNumber: '',
      floor: defaultFloor,
      roomTypeId: roomTypes[0]?.id || '',
      operationalStatus: 'READY',
      notes: '',
    });
    setShowRoomModal(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setModalError(null);
    setFormData({
      roomNumber: room.roomNumber || '',
      floor: room.floor || 1,
      roomTypeId: room.roomTypeId || room.roomType?.id || '',
      operationalStatus: room.operationalStatus || 'READY',
      notes: room.notes || '',
    });
    setShowRoomModal(true);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!formData.roomNumber.trim()) {
      setModalError('Vui lòng nhập số phòng.');
      return;
    }
    if (!formData.roomTypeId) {
      setModalError('Vui lòng chọn hạng phòng.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        roomNumber: formData.roomNumber.trim(),
        floor: parseInt(formData.floor, 10) || 1,
        roomTypeId: parseInt(formData.roomTypeId, 10),
        operationalStatus: formData.operationalStatus,
        notes: formData.notes.trim(),
      };

      if (editingRoom) {
        const res = await api.put(`/rooms/physical/${editingRoom.id}`, payload);
        showNotice(res.data.message || `Cập nhật phòng ${payload.roomNumber} thành công!`);
      } else {
        const res = await api.post('/rooms/physical', payload);
        showNotice(res.data.message || `Thêm phòng ${payload.roomNumber} thành công!`);
      }

      setShowRoomModal(false);
      setEditingRoom(null);
      fetchData();
    } catch (err) {
      setModalError(err.message || 'Không thể lưu thông tin phòng.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRoom) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/rooms/physical/${deletingRoom.id}`);
      showNotice(res.data.message || `Đã xóa phòng ${deletingRoom.roomNumber} thành công!`);
      setDeletingRoom(null);
      fetchData();
    } catch (err) {
      showNotice(err.message || 'Không thể xóa phòng này.', true);
      setDeletingRoom(null);
    } finally {
      setDeleting(false);
    }
  };

  const currentGroup = FLOOR_TAB_GROUPS.find((g) => g.id === activeTabGroup) || FLOOR_TAB_GROUPS[0];

  // Lọc phòng theo tab nhóm tầng và trạng thái
  const filteredRooms = rooms.filter((r) => {
    const matchGroup = currentGroup.matchFloor(r.floor);
    const matchStatus = statusFilter === 'ALL' || r.operationalStatus === statusFilter;
    return matchGroup && matchStatus;
  });

  const roomsByFloor = filteredRooms.reduce((acc, r) => {
    acc[r.floor] = acc[r.floor] || [];
    acc[r.floor].push(r);
    return acc;
  }, {});

  // Sắp xếp phòng theo số phòng tự nhiên trong từng tầng
  Object.keys(roomsByFloor).forEach((f) => {
    roomsByFloor[f].sort((a, b) =>
      a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true, sensitivity: 'base' })
    );
  });

  const sortedFloors = Object.keys(roomsByFloor).sort((a, b) => Number(a) - Number(b));
  const uniqueFloorCount = new Set(rooms.map((r) => r.floor)).size;

  const getStatusColor = (status) => {
    switch (status) {
      case 'READY':
        return 'bg-emerald-50 border-emerald-300 text-emerald-800';
      case 'CLEANING':
        return 'bg-amber-50 border-amber-300 text-amber-800';
      case 'OCCUPIED':
        return 'bg-rose-50 border-rose-300 text-rose-800';
      case 'MAINTENANCE':
        return 'bg-slate-100 border-slate-300 text-slate-700';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-800';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'READY': return 'Sẵn sàng';
      case 'CLEANING': return 'Cần dọn dẹp';
      case 'OCCUPIED': return 'Đang có khách';
      case 'MAINTENANCE': return 'Bảo trì';
      default: return status;
    }
  };

  const totalInCurrentGroup = rooms.filter((r) => currentGroup.matchFloor(r.floor)).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Sơ Đồ Tòa Nhà & Buồng Phòng ({uniqueFloorCount || 10} Tầng - {rooms.length} Phòng)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Phân vùng theo cụm 3 tầng, hỗ trợ cập nhật trạng thái nhanh và quản lý thêm, sửa, xóa phòng vật lý.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchData}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Làm mới sơ đồ</span>
          </button>

          {isAdmin && (
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white text-xs font-semibold shadow-sm transition-all"
            >
              <Plus className="w-4 h-4 text-[#C5A880]" />
              <span>Thêm Phòng Mới</span>
            </button>
          )}
        </div>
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

      {/* 3-Floor Tab Navigation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {FLOOR_TAB_GROUPS.map((tab) => {
          const isSelected = activeTabGroup === tab.id;
          const tabRoomCount = rooms.filter((r) => tab.matchFloor(r.floor)).length;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTabGroup(tab.id)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'border-[#0B192C] bg-[#0B192C] text-white shadow-lg ring-2 ring-[#C5A880]/50'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                  isSelected ? 'bg-[#C5A880] text-slate-950' : 'bg-slate-100 text-slate-600'
                }`}>
                  {tabRoomCount} phòng
                </span>
                {isSelected && <span className="w-2 h-2 rounded-full bg-[#C5A880] animate-pulse" />}
              </div>
              <div className="mt-3">
                <h3 className={`font-serif text-base font-bold leading-tight ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                  {tab.title}
                </h3>
                <p className={`text-[11px] mt-0.5 truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {tab.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Status Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-900 mr-1">Lọc trạng thái:</span>
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'READY', label: 'Sẵn sàng', color: 'bg-emerald-500' },
            { id: 'OCCUPIED', label: 'Đang có khách', color: 'bg-rose-500' },
            { id: 'CLEANING', label: 'Cần dọn dẹp', color: 'bg-amber-500' },
            { id: 'MAINTENANCE', label: 'Bảo trì', color: 'bg-slate-400' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setStatusFilter(s.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                statusFilter === s.id
                  ? 'ring-2 ring-[#0B192C] bg-slate-100 font-bold'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              {s.color && <span className={`w-2.5 h-2.5 rounded-full ${s.color}`} />}
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <span className="text-[11px] text-slate-500 font-medium">
          Đang xem <strong>{filteredRooms.length}</strong> / {totalInCurrentGroup} phòng trong <strong>{currentGroup.title}</strong>
        </span>
      </div>

      {/* Floors Display View */}
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#C5A880] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sortedFloors.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
          Không có phòng nào phù hợp với bộ lọc trong nhóm tầng này.
        </div>
      ) : (
        <div className="space-y-6">
          {sortedFloors.map((floor) => {
            const floorRooms = roomsByFloor[floor] || [];
            const roomTypeNames = [...new Set(floorRooms.map((r) => r.roomType?.name))].filter(Boolean).join(' & ');

            return (
              <div key={floor} className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-[#0B192C] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                      T{floor}
                    </span>
                    <span>Tầng {floor} — {roomTypeNames}</span>
                  </h3>
                  <span className="text-xs text-slate-500 font-semibold px-2.5 py-1 rounded-full bg-slate-100">
                    {floorRooms.length} phòng
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                  {floorRooms.map((room) => {
                    const isUpdating = updatingId === room.id;
                    return (
                      <div
                        key={room.id}
                        className={`p-3.5 rounded-xl border-2 transition-all shadow-xs flex flex-col justify-between ${getStatusColor(room.operationalStatus)}`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div>
                            <span className="text-[9px] font-mono uppercase tracking-wider block opacity-75">
                              Phòng
                            </span>
                            <span className="font-serif text-2xl font-bold block">
                              {room.roomNumber}
                            </span>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/90 shadow-xs">
                              {getStatusLabel(room.operationalStatus)}
                            </span>
                            {isAdmin && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(room)}
                                  title={`Sửa phòng ${room.roomNumber}`}
                                  className="p-1 rounded-md bg-white/80 hover:bg-blue-600 hover:text-white text-slate-600 transition-colors shadow-xs"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingRoom(room)}
                                  title={`Xóa phòng ${room.roomNumber}`}
                                  className="p-1 rounded-md bg-white/80 hover:bg-rose-600 hover:text-white text-rose-600 transition-colors shadow-xs"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 text-[11px] opacity-90">
                          <p className="font-semibold truncate">{room.roomType?.name}</p>
                          <p className="text-[10px] opacity-75">
                            {(room.roomType?.basePrice || 0).toLocaleString('vi-VN')} đ/đêm
                          </p>
                          {room.notes && (
                            <p className="text-[10px] mt-1 italic opacity-80 truncate" title={room.notes}>
                              Ghi chú: {room.notes}
                            </p>
                          )}
                        </div>

                        {/* Status Action Buttons */}
                        <div className="mt-3 pt-2 border-t border-black/10 flex flex-wrap gap-1 text-[9px]">
                          {room.operationalStatus !== 'READY' && (
                            <button
                              onClick={() => handleStatusChange(room.id, 'READY')}
                              disabled={isUpdating}
                              className="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
                            >
                              Sẵn sàng
                            </button>
                          )}
                          {room.operationalStatus !== 'CLEANING' && room.operationalStatus !== 'OCCUPIED' && (
                            <button
                              onClick={() => handleStatusChange(room.id, 'CLEANING')}
                              disabled={isUpdating}
                              className="px-1.5 py-0.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-medium transition-colors"
                            >
                              Dọn dẹp
                            </button>
                          )}
                          {room.operationalStatus !== 'MAINTENANCE' && room.operationalStatus !== 'OCCUPIED' && (
                            <button
                              onClick={() => handleStatusChange(room.id, 'MAINTENANCE')}
                              disabled={isUpdating}
                              className="px-1.5 py-0.5 rounded bg-slate-600 hover:bg-slate-700 text-white font-medium transition-colors"
                            >
                              Bảo trì
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="bg-[#0B192C] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BedDouble className="w-5 h-5 text-[#C5A880]" />
                <h3 className="font-serif text-lg font-bold">
                  {editingRoom ? `Sửa Thông Tin Phòng ${editingRoom.roomNumber}` : 'Thêm Phòng Vật Lý Mới'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRoomModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="p-6 space-y-4 text-xs">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Số phòng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    placeholder="VD: 111, 411, 1011..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Tầng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Hạng phòng <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={formData.roomTypeId}
                  onChange={(e) => setFormData({ ...formData, roomTypeId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                >
                  <option value="">-- Chọn hạng phòng --</option>
                  {roomTypes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.name} ({rt.basePrice.toLocaleString('vi-VN')} đ/đêm)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Trạng thái vận hành</label>
                <select
                  value={formData.operationalStatus}
                  onChange={(e) => setFormData({ ...formData, operationalStatus: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                >
                  <option value="READY">Sẵn sàng (READY)</option>
                  <option value="CLEANING">Cần dọn dẹp (CLEANING)</option>
                  <option value="MAINTENANCE">Đang bảo trì (MAINTENANCE)</option>
                  {editingRoom?.operationalStatus === 'OCCUPIED' && (
                    <option value="OCCUPIED">Đang có khách (OCCUPIED)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Ghi chú phòng</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="VD: View ban công rộng, gần thang máy..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0B192C] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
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
                  {saving ? 'Đang lưu...' : editingRoom ? 'Lưu thay đổi' : 'Thêm phòng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Room Confirmation Modal */}
      {deletingRoom && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                <h3 className="font-serif text-lg font-bold">Xác Nhận Xóa Phòng</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeletingRoom(null)}
                className="text-rose-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-slate-700">
              <p className="text-sm">
                Bạn có chắc chắn muốn xóa <strong>Phòng {deletingRoom.roomNumber}</strong> (Tầng {deletingRoom.floor} — {deletingRoom.roomType?.name}) khỏi sơ đồ khách sạn?
              </p>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                Lưu ý: Phòng đang có khách lưu trú hoặc đang được gán cho đơn đặt phòng chưa hoàn tất sẽ không thể xóa để đảm bảo an toàn dữ liệu.
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingRoom(null)}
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
