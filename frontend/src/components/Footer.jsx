import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Phone, Mail, Clock, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B192C] text-slate-400 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#C5A880] to-[#9A7B4F] flex items-center justify-center text-slate-900 shadow">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-wider text-white block">
                  THE LIEMS
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#C5A880] block">
                  Hotel & Resort
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Không gian nghỉ dưỡng sang trọng bậc nhất, kết hợp hài hòa giữa nét đẹp kiến trúc hiện đại và dịch vụ lưu trú đẳng cấp 5 sao quốc tế.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#C5A880]">
              <ShieldCheck className="w-4 h-4" />
              <span>Cam kết giá tốt nhất & Đặt phòng an toàn</span>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h4 className="font-serif text-white font-semibold text-base tracking-wide border-b border-slate-800 pb-2">
              Thông Tin Liên Hệ
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                <span>331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>Hotline: 1900 6868 - (0236) 3888 999</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>Email: THELIEM@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>Tiếp tân: Phục vụ 24/7 tất cả các ngày</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif text-white font-semibold text-base tracking-wide border-b border-slate-800 pb-2">
              Liên Kết Nhanh
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/rooms" className="hover:text-[#C5A880] transition-colors">Danh sách loại phòng & Giá</Link>
              </li>
              <li>
                <Link to="/offers" className="hover:text-[#C5A880] transition-colors">Chương trình khuyến mãi hè 2026</Link>
              </li>
              <li>
                <Link to="/lookup" className="hover:text-[#C5A880] transition-colors">Tra cứu mã đặt phòng (Booking Lookup)</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C5A880] transition-colors">Về chúng tôi & Triết lý phục vụ</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C5A880] transition-colors">Bản đồ chỉ đường & Gửi ý kiến</Link>
              </li>
            </ul>
          </div>

          {/* Policies & Newsletter */}
          <div className="space-y-3">
            <h4 className="font-serif text-white font-semibold text-base tracking-wide border-b border-slate-800 pb-2">
              Chính Sách & Quy Định
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Giờ nhận phòng: 14:00 | Giờ trả phòng: 12:00</li>
              <li>• Miễn phí hủy phòng trước 48 giờ</li>
              <li>• Hỗ trợ thanh toán thẻ quốc tế, VNPay & QR Pay</li>
              <li>• Nghiêm cấm hút thuốc trong toàn bộ khu vực phòng ngủ</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 THE LIEMS Luxury Hotel & Resort. Mọi quyền được bảo lưu.</p>
          <div className="flex items-center gap-1">
            <span>Dịch vụ lưu trú & nghỉ dưỡng tiêu chuẩn 5 sao</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
