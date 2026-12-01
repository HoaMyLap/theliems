import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import RoomCard from '../components/RoomCard';
import SearchBar from '../components/SearchBar';
import { Filter, SlidersHorizontal, AlertCircle, ArrowUpDown } from 'lucide-react';

export default function RoomsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [maxPrice, setMaxPrice] = useState(5000000);
  const [selectedAdults, setSelectedAdults] = useState('ALL');
  const [sortBy, setSortBy] = useState('PRICE_ASC');

  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const adults = searchParams.get('adults');
  const children = searchParams.get('children');

  const fetchRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      let endpoint = '/rooms/types';
      const params = {};

      if (checkIn && checkOut) {
        endpoint = '/rooms/search';
        params.checkIn = checkIn;
        params.checkOut = checkOut;
        if (adults) params.adults = adults;
        if (children) params.children = children;
      }

      const res = await api.get(endpoint, { params });
      setRooms(res.data.data || []);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách phòng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [checkIn, checkOut, adults, children]);

  // Client-side filtering & sorting
  const filteredRooms = rooms
    .filter((r) => r.basePrice <= maxPrice)
    .filter((r) => {
      if (selectedAdults === 'ALL') return true;
      return r.capacityAdults >= parseInt(selectedAdults);
    })
    .sort((a, b) => {
      if (sortBy === 'PRICE_ASC') return a.basePrice - b.basePrice;
      if (sortBy === 'PRICE_DESC') return b.basePrice - a.basePrice;
      return 0;
    });

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header Banner */}
      <div className="bg-[#0B192C] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Khám phá trải nghiệm nghỉ dưỡng
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight">
            Danh Sách Loại Phòng & Mức Giá
          </h1>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-300 font-light">
            Tất cả các phòng đều được trang bị nệm chuẩn 5 sao, bồn tắm view kính và minibar tiện nghi.
          </p>
        </div>
      </div>

      {/* Floating Search Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <SearchBar
          initialValues={{ checkIn, checkOut, adults, children }}
          onSearch={(vals) => setSearchParams(vals)}
        />
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filter Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm sticky top-28 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 font-serif font-bold text-slate-900 text-base">
                  <SlidersHorizontal className="w-4 h-4 text-[#C5A880]" />
                  <span>Bộ Lọc Tìm Kiếm</span>
                </div>
                <button
                  onClick={() => {
                    setMaxPrice(5000000);
                    setSelectedAdults('ALL');
                    setSortBy('PRICE_ASC');
                  }}
                  className="text-[11px] text-[#1E3E62] hover:underline"
                >
                  Đặt lại
                </button>
              </div>

              {/* Price range */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-700 block">
                  Giá tối đa: <span className="text-[#1E3E62] font-bold">{maxPrice.toLocaleString('vi-VN')} đ/đêm</span>
                </label>
                <input
                  type="range"
                  min="500000"
                  max="5000000"
                  step="100000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#C5A880] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>500.000 đ</span>
                  <span>5.000.000 đ</span>
                </div>
              </div>

              {/* Adults Capacity */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Số lượng người lớn tối thiểu
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['ALL', '2', '4'].map((val) => (
                    <button
                      key={val}
                      onClick={() => setSelectedAdults(val)}
                      className={`py-2 rounded-lg text-xs font-medium transition-all ${
                        selectedAdults === val
                          ? 'bg-[#0B192C] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {val === 'ALL' ? 'Tất cả' : `${val}+ khách`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quality Guarantee Box */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-600 space-y-1.5">
                <p className="font-semibold text-slate-800">Chính sách ưu đãi:</p>
                <p>✓ Miễn phí hủy trước 48h</p>
                <p>✓ Đặt nhanh không cần tài khoản</p>
                <p>✓ Thanh toán tại quầy hoặc online</p>
              </div>
            </div>
          </div>

          {/* Room Results List */}
          <div className="lg:col-span-3 space-y-6">
            {/* Top Results Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-slate-600">
                Tìm thấy <span className="font-bold text-slate-900">{filteredRooms.length}</span> loại phòng phù hợp
                {checkIn && checkOut && (
                  <span className="ml-2 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                    (Lịch: {checkIn} → {checkOut})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Sắp xếp:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="PRICE_ASC">Giá tăng dần</option>
                  <option value="PRICE_DESC">Giá giảm dần</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Room cards grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-white animate-pulse" />
                ))}
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="font-serif text-lg font-bold text-slate-800">
                  Không tìm thấy loại phòng phù hợp
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Bạn vui lòng thử nới lỏng bộ lọc giá hoặc chọn lại khoảng ngày nhận và trả phòng khác nhé.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    searchParams={{ checkIn, checkOut, adults, children }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
