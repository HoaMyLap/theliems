import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, ExternalLink } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0B192C] text-white py-14 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-3">
          <span className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold block">
            Kết nối cùng chúng tôi
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Liên Hệ THE LIEMS Hotel
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-light max-w-md mx-auto">
            Bộ phận tiếp tân và chăm sóc khách hàng luôn túc trực 24/7 để lắng nghe và hỗ trợ bạn.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Contact Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">
                Thông Tin Trụ Sở Khách Sạn
              </h3>
              <ul className="space-y-4 text-xs text-slate-600">
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block text-sm">Địa chỉ khách sạn:</span>
                    <span>331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM</span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block text-sm">Đường dây nóng (Hotline 24/7):</span>
                    <span>1900 6868 - (0236) 3888 999</span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block text-sm">Hòm thư điện tử:</span>
                    <span>THELIEM@gmail.com - booking@theliems.com</span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C5A880]/15 text-[#1E3E62] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block text-sm">Thời gian phục vụ:</span>
                    <span>Check-in 14:00 | Check-out 12:00 | Lễ tân mở cửa 24/7 cả ngày lễ, Tết</span>
                  </div>
                </li>
              </ul>
            </div>

            {/* Real Interactive Google Maps View */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200/90 space-y-3 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <span className="font-serif font-bold text-slate-900 text-sm">Bản Đồ Vị Trí Khách Sạn</span>
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=331+Qu%E1%BB%91c+l%E1%BB%99+1A,+An+Ph%C3%BA+%C4%90%C3%B4ng,+TP.HCM"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3E62] hover:text-[#C5A880] transition-colors"
                >
                  <span>Chỉ đường trên Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 h-80 relative">
                <iframe
                  title="Bản đồ THE LIEMS Hotel"
                  src="https://maps.google.com/maps?q=331%20Qu%E1%BB%91c%20l%E1%BB%99%201A,%20An%20Ph%C3%BA%20%C4%90%C3%B4ng,%20H%E1%BB%93%20Ch%C3%AD%20Minh&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                />
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM (Bạn có thể phóng to, thu nhỏ và di chuyển trực tiếp trên bản đồ)</span>
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">
              Gửi Tin Nhắn / Yêu Cầu Hỗ Trợ
            </h3>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-slate-900 text-lg">Cảm ơn bạn đã liên hệ!</h4>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Bộ phận lễ tân THE LIEMS đã tiếp nhận thông tin và sẽ phản hồi qua email/số điện thoại của bạn trong vòng 15 phút.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Họ và tên của bạn <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Email liên hệ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@example.com"
                      className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Số điện thoại <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0912345678"
                      className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Nội dung tin nhắn / Thắc mắc <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Bạn cần hỗ trợ về đặt phòng đoàn, dịch vụ đưa đón, hội nghị hay thực đơn ăn uống..."
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#C5A880]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#0B192C] hover:bg-[#1E3E62] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <Send className="w-4 h-4 text-[#C5A880]" />
                  <span>Gửi Tin Nhắn Cho Khách Sạn</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
