import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, Search, ArrowRight } from 'lucide-react';

export default function SearchBar({ onSearch, initialValues = {} }) {
  const navigate = useNavigate();

  // Mặc định: ngày mai nhận, 2 ngày sau trả
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next2Days = new Date();
  next2Days.setDate(next2Days.getDate() + 3);

  const formatDate = (d) => d.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(initialValues.checkIn || formatDate(tomorrow));
  const [checkOut, setCheckOut] = useState(initialValues.checkOut || formatDate(next2Days));
  const [adults, setAdults] = useState(initialValues.adults || 2);
  const [children, setChildren] = useState(initialValues.children || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ checkIn, checkOut, adults, children });
    } else {
      navigate(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-200/80 max-w-5xl mx-auto -mt-12 relative z-20 text-slate-800"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Check-in */}
        <div className="flex flex-col p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-[#C5A880] transition-colors">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Calendar className="w-3.5 h-3.5 text-[#C5A880]" />
            <span>Ngày nhận phòng</span>
          </label>
          <input
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="bg-transparent font-medium text-sm text-slate-900 focus:outline-none cursor-pointer"
            required
          />
        </div>

        {/* Check-out */}
        <div className="flex flex-col p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-[#C5A880] transition-colors">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Calendar className="w-3.5 h-3.5 text-[#C5A880]" />
            <span>Ngày trả phòng</span>
          </label>
          <input
            type="date"
            min={checkIn || new Date().toISOString().split('T')[0]}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="bg-transparent font-medium text-sm text-slate-900 focus:outline-none cursor-pointer"
            required
          />
        </div>

        {/* Guests */}
        <div className="flex flex-col p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-[#C5A880] transition-colors">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Users className="w-3.5 h-3.5 text-[#C5A880]" />
            <span>Số khách</span>
          </label>
          <div className="flex items-center gap-2">
            <select
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} Người lớn</option>
              ))}
            </select>
            <span className="text-slate-300">|</span>
            <select
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none cursor-pointer"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n} Trẻ em</option>
              ))}
            </select>
          </div>
        </div>

        {/* Search button */}
        <div className="flex items-stretch">
          <button
            type="submit"
            className="w-full h-full min-h-[52px] rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg group"
          >
            <Search className="w-4 h-4 text-[#C5A880] group-hover:scale-110 transition-transform" />
            <span>Tìm Phòng Trống</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </form>
  );
}
