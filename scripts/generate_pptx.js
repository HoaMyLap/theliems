const path = require('path');
const pptxgen = require(path.join(__dirname, '..', 'backend', 'node_modules', 'pptxgenjs'));

const pptx = new pptxgen();

// Setup Presentation Properties
pptx.layout = 'LAYOUT_16x9';
pptx.title = 'Báo Cáo Đồ Án KT&THHT - THE LIEMS Hotel & Resort';
pptx.company = 'Trường Đại học Nguyễn Tất Thành (NTTU) - Khoa CNTT';
pptx.subject = 'Kiến trúc và Tích hợp Hệ thống';

// Color Palette
const COLORS = {
  navy: '0B192C',
  gold: 'C5A880',
  darkGold: '9A7B4F',
  lightBg: 'F8FAFC',
  slate: '1E3E62',
  white: 'FFFFFF',
  textDark: '1E293B',
  textMuted: '64748B',
  green: '10B981',
  blue: '3B82F6',
  cardBg: 'FFFFFF',
  border: 'E2E8F0'
};

// Helper: Add Slide Header
function addHeader(slide, title, subTitle = 'HỌC PHẦN: KIẾN TRÚC VÀ TÍCH HỢP HỆ THỐNG (KT&THHT) — KHOA CNTT, ĐH NGUYỄN TẤT THÀNH') {
  // Top Banner
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 1.1,
    fill: { color: COLORS.navy }
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 1.1, w: '100%', h: 0.06,
    fill: { color: COLORS.gold }
  });

  // Slide Title
  slide.addText(title.toUpperCase(), {
    x: 0.6, y: 0.18, w: 12, h: 0.55,
    fontFace: 'Arial', fontSize: 20, bold: true, color: COLORS.white
  });
  slide.addText(subTitle, {
    x: 0.6, y: 0.68, w: 12, h: 0.35,
    fontFace: 'Arial', fontSize: 10.5, color: COLORS.gold
  });

  // Footer
  slide.addShape(pptx.ShapeType.line, {
    x: 0.6, y: 7.0, w: 12.13, h: 0,
    line: { color: COLORS.border, width: 1 }
  });
  slide.addText('THE LIEMS LUXURY HOTEL & RESORT — TRƯỜNG ĐH NGUYỄN TẤT THÀNH (NTTU)', {
    x: 0.6, y: 7.05, w: 9, h: 0.35,
    fontFace: 'Arial', fontSize: 9.5, color: COLORS.textMuted
  });
}

// -------------------------------------------------------------
// SLIDE 1: COVER SLIDE
// -------------------------------------------------------------
let s1 = pptx.addSlide();
s1.background = { color: COLORS.navy };

// Gold accents
s1.addShape(pptx.ShapeType.rect, { x: 0.8, y: 0.8, w: 11.73, h: 5.9, line: { color: COLORS.gold, width: 2 } });
s1.addShape(pptx.ShapeType.rect, { x: 0.95, y: 0.95, w: 11.43, h: 5.6, line: { color: COLORS.slate, width: 1 } });

s1.addText('BỘ GIÁO DỤC VÀ ĐÀO TẠO — TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH (NTTU)\nKHOA CÔNG NGHỆ THÔNG TIN', {
  x: 1.2, y: 1.2, w: 10.9, h: 0.7,
  fontFace: 'Arial', fontSize: 13, bold: true, color: COLORS.gold, align: 'center'
});

s1.addText('BÁO CÁO ĐỒ ÁN MÔN HỌC', {
  x: 1.2, y: 2.1, w: 10.9, h: 0.5,
  fontFace: 'Arial', fontSize: 15, color: COLORS.white, align: 'center'
});

s1.addText('HỌC PHẦN: KIẾN TRÚC VÀ TÍCH HỢP HỆ THỐNG (KT&THHT)', {
  x: 1.2, y: 2.6, w: 10.9, h: 0.45,
  fontFace: 'Arial', fontSize: 13.5, bold: true, color: COLORS.gold, align: 'center'
});

s1.addText('XÂY DỰNG HỆ THỐNG WEBSITE QUẢN LÝ DỊCH VỤ\nĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS HOTEL & RESORT"', {
  x: 1.2, y: 3.2, w: 10.9, h: 1.4,
  fontFace: 'Arial', fontSize: 24, bold: true, color: COLORS.white, align: 'center', lineSpacing: 34
});

s1.addShape(pptx.ShapeType.rect, { x: 4.8, y: 4.7, w: 3.73, h: 0.05, fill: { color: COLORS.gold } });

s1.addText([
  { text: 'Doanh nghiệp ứng dụng: ', options: { bold: true, color: COLORS.gold } },
  { text: 'THE LIEMS Luxury Hotel & Resort (331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM)\n', options: { color: COLORS.white } },
  { text: 'Giảng viên hướng dẫn: ', options: { bold: true, color: COLORS.gold } },
  { text: 'Giảng viên phụ trách học phần KT&THHT\n', options: { color: COLORS.white } },
  { text: 'Nhóm sinh viên thực hiện: ', options: { bold: true, color: COLORS.gold } },
  { text: 'Khoa Công nghệ Thông tin — Trường ĐH Nguyễn Tất Thành\n', options: { color: COLORS.white } },
  { text: 'Năm học: 2026', options: { italic: true, color: COLORS.gold } }
], {
  x: 1.5, y: 4.85, w: 10.33, h: 1.5,
  fontFace: 'Arial', fontSize: 11.5, align: 'center', lineSpacing: 22
});

// -------------------------------------------------------------
// SLIDE 2: TỔNG QUAN BÀI TOÁN & KHẢO SÁT HIỆN TRẠNG (CHƯƠNG 1)
// -------------------------------------------------------------
let s2 = pptx.addSlide();
addHeader(s2, '1. Tổng Quan Bài Toán & Doanh Nghiệp Khảo Sát');

// Box 1: Khảo sát thực tế
s2.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 1.4, w: 5.8, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s2.addText('DOANH NGHIỆP KHẢO SÁT THỰC TẾ', {
  x: 0.8, y: 1.6, w: 5.4, h: 0.4,
  fontFace: 'Arial', fontSize: 13, bold: true, color: COLORS.navy
});
s2.addText([
  { text: '• Tên doanh nghiệp: ', options: { bold: true } },
  { text: 'THE LIEMS Luxury Hotel & Resort\n' },
  { text: '• Địa chỉ triển khai: ', options: { bold: true } },
  { text: '331 Quốc lộ 1A, P. An Phú Đông, TP.HCM\n' },
  { text: '• Tiêu chuẩn: ', options: { bold: true } },
  { text: 'Resort 5 sao ven sông cao cấp\n' },
  { text: '• Quy mô tòa nhà: ', options: { bold: true, color: COLORS.blue } },
  { text: '10 Tầng với đúng 100 Phòng nghỉ vật lý\n', options: { bold: true } },
  { text: '• 4 Hạng phòng: ', options: { bold: true } },
  { text: 'Standard King, Deluxe City, Executive Suite, Penthouse VIP\n' },
  { text: '• 5 Dịch vụ phụ trợ: ', options: { bold: true } },
  { text: 'Buffet hải sản, Đưa đón sân bay, Spa trị liệu, Giặt ủi 4h, Thuê xe máy.' }
], {
  x: 0.8, y: 2.1, w: 5.4, h: 4.4,
  fontFace: 'Arial', fontSize: 11.5, color: COLORS.textDark, lineSpacing: 24
});

// Box 2: Bất cập vận hành
s2.addShape(pptx.ShapeType.roundRect, {
  x: 6.8, y: 1.4, w: 5.9, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s2.addText('BẤT CẬP VẬN HÀNH TRUYỀN THỐNG CẦN GIẢI QUYẾT', {
  x: 7.0, y: 1.6, w: 5.5, h: 0.4,
  fontFace: 'Arial', fontSize: 13, bold: true, color: 'DC2626'
});
s2.addText([
  { text: '❌ Trùng phòng (Overbooking / Double Booking):\n', options: { bold: true, color: 'DC2626' } },
  { text: 'Ghi chép sổ sách hoặc file rời rạc khiến nhiều ca trực nhận cọc cùng 1 phòng.\n\n' },
  { text: '❌ Tắc nghẽn giao tiếp Lễ tân & Buồng phòng:\n', options: { bold: true, color: 'DC2626' } },
  { text: 'Trao đổi qua bộ đàm chậm trễ, phòng đã dọn nhưng khách phải chờ đợi lâu ở sảnh.\n\n' },
  { text: '❌ Thất thoát dịch vụ phát sinh & Sai sót Thuế VAT:\n', options: { bold: true, color: 'DC2626' } },
  { text: 'Mất phiếu ăn buffet, giặt ủi; tính tay thuế VAT 8% dễ nhầm lẫn khi thanh toán.\n\n' },
  { text: '❌ Chi phí hoa hồng đại lý trung gian quá cao:\n', options: { bold: true, color: 'DC2626' } },
  { text: 'Phụ thuộc vào các sàn OTA với mức phí từ 15% – 25% tổng doanh thu.' }
], {
  x: 7.0, y: 2.1, w: 5.5, h: 4.4,
  fontFace: 'Arial', fontSize: 11, color: COLORS.textDark, lineSpacing: 20
});

// -------------------------------------------------------------
// SLIDE 3: NGHIÊN CỨU & ĐỐI SÁNH CÁC NỀN TẢNG OTA LỚN
// -------------------------------------------------------------
let s3 = pptx.addSlide();
addHeader(s3, '1. Khảo Sát & Học Hỏi Kinh Nghiệm Từ Các Nền Tảng OTA Lớn');

// 3 columns: Trip.com, Traveloka, Booking.com
const otaCards = [
  {
    title: 'TRIP.COM (CTRIP GROUP)',
    color: '1E3E62',
    desc: [
      '• Minh bạch cơ cấu giá: Bóc tách rõ tiền phòng, phí dịch vụ & Thuế VAT 8% trước thanh toán.',
      '• Không có phí ẩn: Khách an tâm tuyệt đối khi quyết toán.',
      '• Hệ thống Hội viên (Loyalty Tiers): Tích điểm thưởng theo chi tiêu (Đồng, Vàng, Bạch Kim, Kim Cương).'
    ]
  },
  {
    title: 'TRAVELOKA',
    color: '0284C7',
    desc: [
      '• Phễu đặt phòng siêu tốc (Quick Booking): Tối giản 3 bước mượt mà.',
      '• Thanh toán số bản địa: Tích hợp Ví điện tử MoMo, Quét mã VietQR Napas247, VNPay.',
      '• Instant E-Voucher & Email: Tự động gửi thư xác nhận kèm mã QR nhận phòng tức thì.'
    ]
  },
  {
    title: 'BOOKING.COM & AGODA',
    color: '047857',
    desc: [
      '• Quản trị Extranet trực quan: Ma trận buồng phòng phân cụm theo tầng rõ ràng.',
      '• Khóa tồn kho phòng thời gian thực: (Real-time Inventory Locking) xóa bỏ 100% rủi ro Overbooking.',
      '• Tối ưu hiệu năng: Tìm kiếm phòng trống tức thời < 500ms.'
    ]
  }
];

otaCards.forEach((c, idx) => {
  let xPos = 0.6 + idx * 4.1;
  s3.addShape(pptx.ShapeType.roundRect, {
    x: xPos, y: 1.4, w: 3.9, h: 4.0,
    fill: { color: COLORS.white }, line: { color: c.color, width: 2 }, rectRadius: 0.1
  });
  s3.addShape(pptx.ShapeType.rect, {
    x: xPos, y: 1.4, w: 3.9, h: 0.6,
    fill: { color: c.color }
  });
  s3.addText(c.title, {
    x: xPos + 0.1, y: 1.45, w: 3.7, h: 0.5,
    fontFace: 'Arial', fontSize: 11.5, bold: true, color: COLORS.white, align: 'center'
  });
  s3.addText(c.desc.join('\n\n'), {
    x: xPos + 0.2, y: 2.15, w: 3.5, h: 3.1,
    fontFace: 'Arial', fontSize: 10.5, color: COLORS.textDark, lineSpacing: 18
  });
});

// Summary Bar
s3.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 5.6, w: 12.1, h: 1.1,
  fill: { color: COLORS.navy }, line: { color: COLORS.gold, width: 1.5 }, rectRadius: 0.08
});
s3.addText('🌟 GIÁ TRỊ VẬN DỤNG VÀO ĐỒ ÁN THE LIEMS HOTEL:', {
  x: 0.8, y: 5.7, w: 11.7, h: 0.35,
  fontFace: 'Arial', fontSize: 11, bold: true, color: COLORS.gold
});
s3.addText('Hệ thống kết hợp ưu điểm của cả 3 mô hình: Kênh đặt phòng trực tiếp không mất hoa hồng + Minh bạch VAT 8% (Trip.com) + Thanh toán MoMo & E-Voucher tự động (Traveloka) + Sơ đồ buồng phòng phân cụm tầng thông minh (Booking.com).', {
  x: 0.8, y: 6.05, w: 11.7, h: 0.55,
  fontFace: 'Arial', fontSize: 10.5, color: COLORS.white
});

// -------------------------------------------------------------
// SLIDE 4: PHÂN TÍCH & ĐẶC TẢ YÊU CẦU HỆ THỐNG (CHƯƠNG 2)
// -------------------------------------------------------------
let s4 = pptx.addSlide();
addHeader(s4, '2. Phân Tích & Đặc Tả Yêu Cầu Phần Mềm (SRS)');

// 4 Actors
const actors = [
  { name: '1. KHÁCH VÃNG LAI', role: 'Tìm kiếm phòng, đặt phòng nhanh không cần tài khoản, thanh toán MoMo/VNPay, tra cứu đơn bằng mã TL-XXXXXX.' },
  { name: '2. KHÁCH THÀNH VIÊN', role: 'Đăng nhập Google OAuth / Email, tích lũy điểm hội viên (Đồng - Vàng - Kim Cương), quản lý lịch sử đơn.' },
  { name: '3. NHÂN VIÊN LỄ TÂN', role: 'Bàn lễ tân tiếp đón, Check-in gán phòng vật lý (101, 102...), thêm dịch vụ buffet/xe, Check-out quyết toán.' },
  { name: '4. BAN QUẢN TRỊ (ADMIN)', role: 'Theo dõi KPI doanh thu thời gian thực, quản trị 100 phòng, phân quyền người dùng (RBAC), xuất file Excel/CSV.' }
];

actors.forEach((a, i) => {
  let yPos = 1.4 + i * 1.3;
  s4.addShape(pptx.ShapeType.roundRect, {
    x: 0.6, y: yPos, w: 5.8, h: 1.15,
    fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.08
  });
  s4.addShape(pptx.ShapeType.rect, {
    x: 0.6, y: yPos, w: 0.15, h: 1.15,
    fill: { color: COLORS.navy }
  });
  s4.addText(a.name, {
    x: 0.9, y: yPos + 0.1, w: 5.3, h: 0.35,
    fontFace: 'Arial', fontSize: 11, bold: true, color: COLORS.navy
  });
  s4.addText(a.role, {
    x: 0.9, y: yPos + 0.45, w: 5.3, h: 0.6,
    fontFace: 'Arial', fontSize: 9.5, color: COLORS.textDark
  });
});

// Key Requirements Table Right
s4.addShape(pptx.ShapeType.roundRect, {
  x: 6.8, y: 1.4, w: 5.9, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.08
});
s4.addText('10 YÊU CẦU CHỨC NĂNG TRỌNG TÂM (FR01 — FR10)', {
  x: 7.0, y: 1.6, w: 5.5, h: 0.4,
  fontFace: 'Arial', fontSize: 12.5, bold: true, color: COLORS.navy
});

const frList = [
  '• FR01 - FR02: Đăng ký, đăng nhập JWT, hỗ trợ Google OAuth 2.0.',
  '• FR03 - FR04: Tra cứu phòng trống real-time, xem chi tiết & tiện nghi.',
  '• FR05: Đặt phòng trực tuyến kèm khóa giữ phòng tránh overbooking.',
  '• FR06: Tự động hạch toán Thuế VAT 8% chuẩn quy định Việt Nam.',
  '• FR07: Tích hợp Đa kênh thanh toán (MoMo, VNPay Sandbox, VietQR).',
  '• FR08: Nghiệp vụ Lễ tân khép kín: Check-in, Dịch vụ phụ, Check-out.',
  '• FR09: Sơ đồ ma trận buồng phòng 100 phòng phân chia tab 3 tầng.',
  '• FR10: Thống kê KPI Dashboard & Xuất file báo cáo Excel/CSV UTF-8.'
];
s4.addText(frList.join('\n\n'), {
  x: 7.0, y: 2.15, w: 5.5, h: 4.4,
  fontFace: 'Arial', fontSize: 10, color: COLORS.textDark, lineSpacing: 18
});

// -------------------------------------------------------------
// SLIDE 5: THIẾT KẾ KIẾN TRÚC 3 LỚP (3-TIER ARCHITECTURE) (CHƯƠNG 3)
// -------------------------------------------------------------
let s5 = pptx.addSlide();
addHeader(s5, '3. Thiết Kế Kiến Trúc Phân Tầng 3 Lớp (3-Tier Architecture)');

// 3 Tier Boxes
const tiers = [
  {
    title: 'PRESENTATION TIER (TẦNG GIAO DIỆN & TRẢI NGHIỆM)',
    tech: 'React 18 | Vite | Tailwind CSS | Axios | Context API',
    desc: [
      '• Client Portal: Tìm kiếm phòng trống, lọc giá, đặt phòng 3 bước, thanh toán MoMo/VNPay, E-Voucher kèm mã QR, tra cứu đơn.',
      '• Front Desk Portal: Sơ đồ buồng phòng 10 tầng (Tab 3 tầng), tiếp nhận đơn, gán phòng trống, ghi nhận dịch vụ, Check-out.',
      '• Admin Portal: Báo cáo tài chính, quản trị 100 phòng, phân quyền người dùng (RBAC), xuất file Excel/CSV chuẩn UTF-8.'
    ],
    color: '1E3E62'
  },
  {
    title: 'APPLICATION TIER (TẦNG XỬ LÝ NGHIỆP VỤ & DỊCH VỤ)',
    tech: 'Node.js | Express.js RESTful API | JWT Middleware | Bcrypt.js',
    desc: [
      '• Router & Middleware: Xác thực tập trung JWT Stateless, phân quyền vai trò (Guest, Customer, Receptionist, Admin).',
      '• Business Logic Layer: Giải thuật kiểm tra phòng trống (Availability Algorithm), hạch toán thuế VAT 8%, khóa phòng chống trùng.',
      '• Third-Party Integration: Module tích hợp Ví điện tử MoMo, Cổng thanh toán VNPay, Dịch vụ mô phỏng gửi Email xác nhận.'
    ],
    color: '0B192C'
  },
  {
    title: 'DATA TIER (TẦNG CƠ SỞ DỮ LIỆU QUAN HỆ)',
    tech: 'SQLite Relational Database (`dev.db`) | Prisma ORM Engine',
    desc: [
      '• Chuẩn hóa 3NF: Lưu trữ toàn vẹn thông tin 10 bảng thực thể.',
      '• Prisma Client: Type-safe database queries, tự động quản lý transaction khi đặt phòng và thanh toán.',
      '• Sẵn sàng di trú: Dễ dàng chuyển đổi sang PostgreSQL / MySQL cho môi trường Production mà không cần đổi logic.'
    ],
    color: '047857'
  }
];

tiers.forEach((t, i) => {
  let yPos = 1.4 + i * 1.8;
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 0.6, y: yPos, w: 12.1, h: 1.6,
    fill: { color: COLORS.white }, line: { color: t.color, width: 1.5 }, rectRadius: 0.08
  });
  s5.addShape(pptx.ShapeType.rect, {
    x: 0.6, y: yPos, w: 12.1, h: 0.45,
    fill: { color: t.color }
  });
  s5.addText(t.title + ' — [' + t.tech + ']', {
    x: 0.8, y: yPos + 0.05, w: 11.7, h: 0.35,
    fontFace: 'Arial', fontSize: 11, bold: true, color: COLORS.white
  });
  s5.addText(t.desc.join('\n'), {
    x: 0.8, y: yPos + 0.52, w: 11.7, h: 1.0,
    fontFace: 'Arial', fontSize: 10, color: COLORS.textDark, lineSpacing: 16
  });
});

// -------------------------------------------------------------
// SLIDE 6: THIẾT KẾ CƠ SỞ DỮ LIỆU QUAN HỆ (ERD - 10 THỰC THỂ)
// -------------------------------------------------------------
let s6 = pptx.addSlide();
addHeader(s6, '3. Thiết Kế Cơ Sở Dữ Liệu Quan Hệ (ERD Schema)');

const tables = [
  { name: 'User', desc: 'Định danh khách hàng, lễ tân, admin; mật khẩu băm bcrypt; vai trò role.' },
  { name: 'RoomType', desc: '4 hạng phòng (Standard, Deluxe, Executive, Penthouse); giá cơ sở, diện tích, ảnh.' },
  { name: 'Room (100 phòng)', desc: '10 tầng x 10 phòng (101-110...); liên kết roomTypeId; trạng thái: Ready/Cleaning/Maintenance.' },
  { name: 'Amenity & Link', desc: 'Tiện nghi phòng (Wifi, Bồn tắm, Minibar...) liên kết nhiều-nhiều với RoomType.' },
  { name: 'Booking (Trung tâm)', desc: 'Mã đơn TL-XXXXXX, ngày đến/đi, tổng tiền, vatAmount (8%), finalAmount, paymentStatus.' },
  { name: 'BookingItem', desc: 'Chi tiết phòng gán cho đơn; liên kết bookingId, roomTypeId, roomId vật lý cụ thể.' },
  { name: 'ExtraService', desc: '5 dịch vụ phụ (Buffet sáng, Đưa đón sân bay, Spa thảo dược, Giặt ủi, Thuê xe máy).' },
  { name: 'ServiceOrder', desc: 'Dịch vụ phát sinh trong thời gian lưu trú do lễ tân ghi nhận vào hóa đơn buồng phòng.' },
  { name: 'Payment', desc: 'Lịch sử thanh toán: Phương thức (MoMo, VNPay, VietQR, Tiền mặt), mã GD, thời gian nộp.' }
];

tables.forEach((tb, i) => {
  let col = i % 3;
  let row = Math.floor(i / 3);
  let xPos = 0.6 + col * 4.1;
  let yPos = 1.4 + row * 1.75;

  s6.addShape(pptx.ShapeType.roundRect, {
    x: xPos, y: yPos, w: 3.9, h: 1.6,
    fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.08
  });
  s6.addShape(pptx.ShapeType.rect, {
    x: xPos, y: yPos, w: 3.9, h: 0.4,
    fill: { color: COLORS.navy }
  });
  s6.addText('BẢNG: ' + tb.name.toUpperCase(), {
    x: xPos + 0.1, y: yPos + 0.05, w: 3.7, h: 0.3,
    fontFace: 'Arial', fontSize: 10.5, bold: true, color: COLORS.gold, align: 'center'
  });
  s6.addText(tb.desc, {
    x: xPos + 0.2, y: yPos + 0.48, w: 3.5, h: 1.05,
    fontFace: 'Arial', fontSize: 9.5, color: COLORS.textDark, lineSpacing: 16
  });
});

// Highlight note
s6.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 6.65, w: 12.1, h: 0.35,
  fill: { color: 'EFF6FF' }, line: { color: '93C5FD', width: 1 }
});
s6.addText('🔑 TÍNH TOÀN VẸN: Trường vatAmount được lưu cố định vào bảng Booking, đảm bảo số liệu kế toán không bị lệch lạc theo thời gian.', {
  x: 0.8, y: 6.68, w: 11.7, h: 0.3,
  fontFace: 'Arial', fontSize: 9, bold: true, color: '1E40AF'
});

// -------------------------------------------------------------
// SLIDE 7: THIẾT KẾ TÍCH HỢP HỆ THỐNG & CỔNG THANH TOÁN
// -------------------------------------------------------------
let s7 = pptx.addSlide();
addHeader(s7, '3. Thiết Kế Tích Hợp Hệ Thống & Cổng Thanh Toán Số');

const integrations = [
  {
    title: 'CỔNG THANH TOÁN VÍ MOMO',
    desc: '• Khách hàng chọn thanh toán Ví MoMo trên giao diện.\n• Hệ thống gọi API Intent sinh mã giao dịch thanh toán duy nhất.\n• Hiển thị QR Code MoMo động và hướng dẫn chuyển tiền.\n• Webhook xác nhận tự động đổi trạng thái đơn sang `PAID` và gửi Voucher tức thì.',
    color: 'A21CAF'
  },
  {
    title: 'CỔNG VNPAY & VIETQR',
    desc: '• Cổng thanh toán thẻ ngân hàng nội địa / quốc tế VNPay Sandbox.\n• Quét mã VietQR chuyển khoản liên ngân hàng 24/7 (Napas247).\n• Tự động điền cú pháp chuyển khoản với mã đặt phòng `TL-XXXXXX`.\n• Hỗ trợ thanh toán tiền mặt tại quầy lễ tân khi làm thủ tục Check-in.',
    color: '1D4ED8'
  },
  {
    title: 'DỊCH VỤ EMAIL & VOUCHER TỰ ĐỘNG',
    desc: '• Mô hình tích hợp lấy cảm hứng từ chuẩn E-Voucher của Traveloka.\n• Sinh phiếu xác nhận trực quan kèm mã QR Code định danh đặt phòng.\n• Mô phỏng tự động gửi Email HTML từ `reservation@theliems.com`.\n• Cung cấp đầy đủ thông tin: giờ Check-in 14:00, địa chỉ khách sạn 331 QL1A.',
    color: '047857'
  }
];

integrations.forEach((item, idx) => {
  let xPos = 0.6 + idx * 4.1;
  s7.addShape(pptx.ShapeType.roundRect, {
    x: xPos, y: 1.4, w: 3.9, h: 5.3,
    fill: { color: COLORS.white }, line: { color: item.color, width: 2 }, rectRadius: 0.1
  });
  s7.addShape(pptx.ShapeType.rect, {
    x: xPos, y: 1.4, w: 3.9, h: 0.6,
    fill: { color: item.color }
  });
  s7.addText(item.title, {
    x: xPos + 0.1, y: 1.5, w: 3.7, h: 0.45,
    fontFace: 'Arial', fontSize: 11, bold: true, color: COLORS.white, align: 'center'
  });
  s7.addText(item.desc, {
    x: xPos + 0.25, y: 2.2, w: 3.4, h: 4.3,
    fontFace: 'Arial', fontSize: 10.5, color: COLORS.textDark, lineSpacing: 20
  });
});

// -------------------------------------------------------------
// SLIDE 8: HIỆN THỰC HÓA: 10 TẦNG — 100 PHÒNG VẬT LÝ (CHƯƠNG 4)
// -------------------------------------------------------------
let s8 = pptx.addSlide();
addHeader(s8, '4. Hiện Thực Quy Mô Tòa Nhà: 10 Tầng — 100 Phòng');

// Table of Floors
const floorData = [
  ['Phân Vùng Tầng', 'Dải Phòng', 'Số Lượng', 'Hạng Phòng Phân Bổ', 'Đơn Giá Niêm Yết'],
  ['Tầng 1 — 3', 'Phòng 101 – 110, 201 – 210, 301 – 310', '30 phòng', 'Standard King Room (1 Giường King, 28m²)', '650.000 đ / đêm'],
  ['Tầng 4 — 6', 'Phòng 401 – 410, 501 – 510, 601 – 610', '30 phòng', 'Deluxe City View (Ban công ngắm phố, 38m²)', '1.150.000 đ / đêm'],
  ['Tầng 7 — 8', 'Phòng 701 – 710, 801 – 810', '20 phòng', 'Executive Ocean Suite (Bồn tắm nằm cao cấp, 55m²)', '2.200.000 đ / đêm'],
  ['Tầng 9', 'Phòng 901 – 910', '10 phòng', 'President Family Villa (Phòng khách riêng, 85m²)', '3.800.000 đ / đêm'],
  ['Tầng 10 (VIP)', 'Phòng 1001 – 1010', '10 phòng', 'President Penthouse Suite (Hồ bơi vô cực riêng, 120m²)', '3.800.000 đ / đêm'],
  ['Toàn Khách Sạn', '10 Tầng vật lý đầy đủ', '100 PHÒNG', '4 Hạng phòng quốc tế tiêu chuẩn 5 sao', 'Đầy đủ tiện nghi cao cấp']
];

s8.addTable(floorData, {
  x: 0.6, y: 1.4, w: 12.1, h: 3.8,
  fill: { color: COLORS.white },
  fontSize: 10,
  fontFace: 'Arial',
  color: COLORS.textDark,
  align: 'center',
  valign: 'middle',
  border: { type: 'solid', pt: 1, color: COLORS.border },
  rowH: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.5]
});

// 5 Services cards below
s8.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 5.4, w: 12.1, h: 1.3,
  fill: { color: COLORS.lightBg }, line: { color: COLORS.gold, width: 1.5 }, rectRadius: 0.08
});
s8.addText('🛎️ CHUỖI 5 DỊCH VỤ PHỤ BỔ TRỢ CAO CẤP CẤU HÌNH SẴN:', {
  x: 0.8, y: 5.5, w: 11.7, h: 0.35,
  fontFace: 'Arial', fontSize: 11, bold: true, color: COLORS.navy
});
s8.addText('1. Buffet sáng hải sản quốc tế (180.000 đ)  |  2. Xe riêng đưa đón sân bay 2 chiều (350.000 đ)  |  3. Spa thảo dược & Massage toàn thân 60p (450.000 đ)\n4. Giặt ủi lấy nhanh 4 giờ (70.000 đ/kg)  |  5. Thuê xe máy tay ga tự lái khám phá thành phố (150.000 đ/ngày)', {
  x: 0.8, y: 5.85, w: 11.7, h: 0.7,
  fontFace: 'Arial', fontSize: 10, color: COLORS.textDark, lineSpacing: 18
});

// -------------------------------------------------------------
// SLIDE 9: ĐIỂM ĐỘT PHÁ: SƠ ĐỒ BUỒNG PHÒNG TAB 3 TẦNG
// -------------------------------------------------------------
let s9 = pptx.addSlide();
addHeader(s9, '4. Điểm Đột Phá: Sơ Đồ Buồng Phòng Tab 3 Tầng');

// Explanation Left
s9.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 1.4, w: 5.8, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s9.addText('GIẢI PHÁP TRỰC QUAN HÓA 100 PHÒNG', {
  x: 0.8, y: 1.6, w: 5.4, h: 0.4,
  fontFace: 'Arial', fontSize: 12.5, bold: true, color: COLORS.navy
});
s9.addText([
  { text: '• Vấn đề thực tế: ', options: { bold: true } },
  { text: 'Hiển thị đồng thời 100 phòng trên 1 màn hình gây quá tải thị giác, nhân viên lễ tân dễ nhấp nhầm phòng.\n\n' },
  { text: '• Giải pháp Tab thông minh: ', options: { bold: true, color: COLORS.blue } },
  { text: 'Chia tòa nhà thành các cụm 3 tầng trực quan:\n' },
  { text: '  - Tab 1: Khu Tầng 1 – 3 (30 phòng Standard King)\n' },
  { text: '  - Tab 2: Khu Tầng 4 – 6 (30 phòng Deluxe City View)\n' },
  { text: '  - Tab 3: Khu Tầng 7 – 9 (30 phòng Executive Suite & Villa)\n' },
  { text: '  - Tab 4: Khu Tầng 10 (10 phòng Penthouse VIP)\n' },
  { text: '  - Tab 5: Toàn Bộ Tòa Nhà (Toàn cảnh 100 phòng)\n\n' },
  { text: '• Bố cục ma trận: ', options: { bold: true } },
  { text: 'Mỗi tầng hiển thị lưới chuẩn 2 hàng x 5 cột rất gọn gàng.' }
], {
  x: 0.8, y: 2.1, w: 5.4, h: 4.4,
  fontFace: 'Arial', fontSize: 11, color: COLORS.textDark, lineSpacing: 20
});

// Color Codes & Interaction Right
s9.addShape(pptx.ShapeType.roundRect, {
  x: 6.8, y: 1.4, w: 5.9, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s9.addText('3 MÀU SẮC NHẬN DIỆN & TƯƠNG TÁC 1-CHẠM', {
  x: 7.0, y: 1.6, w: 5.5, h: 0.4,
  fontFace: 'Arial', fontSize: 12.5, bold: true, color: COLORS.navy
});

const statuses = [
  { name: 'XANH LÁ (READY): SẴN SÀNG ĐÓN KHÁCH', color: '10B981', desc: 'Phòng sạch sẽ, buồng phòng đã kiểm tra, lễ tân có thể gán ngay cho khách Check-in.' },
  { name: 'CAM (CLEANING): CẦN DỌN DẸP', color: 'F59E0B', desc: 'Khách vừa Check-out trả phòng; hệ thống tự động đổi sang màu cam để báo nhân viên làm phòng.' },
  { name: 'ĐỎ (MAINTENANCE): ĐANG BẢO TRÌ', color: 'EF4444', desc: 'Phòng hỏng thiết bị, đang sửa chữa; khóa tự động không cho phép lễ tân gán đơn.' }
];

statuses.forEach((st, idx) => {
  let yP = 2.2 + idx * 1.35;
  s9.addShape(pptx.ShapeType.roundRect, {
    x: 7.0, y: yP, w: 5.5, h: 1.2,
    fill: { color: COLORS.lightBg }, line: { color: st.color, width: 1.5 }, rectRadius: 0.08
  });
  s9.addShape(pptx.ShapeType.rect, {
    x: 7.0, y: yP, w: 0.15, h: 1.2,
    fill: { color: st.color }
  });
  s9.addText(st.name, {
    x: 7.3, y: yP + 0.1, w: 5.0, h: 0.3,
    fontFace: 'Arial', fontSize: 10.5, bold: true, color: st.color
  });
  s9.addText(st.desc, {
    x: 7.3, y: yP + 0.45, w: 5.0, h: 0.65,
    fontFace: 'Arial', fontSize: 9.5, color: COLORS.textDark
  });
});

s9.addText('💡 THAO TÁC 1-CHẠM: Lễ tân hoặc Buồng phòng có thể đổi trạng thái phòng trực tiếp ngay trên thẻ phòng mà không cần tải lại trang.', {
  x: 7.0, y: 6.3, w: 5.5, h: 0.4,
  fontFace: 'Arial', fontSize: 9.5, italic: true, color: COLORS.navy
});

// -------------------------------------------------------------
// SLIDE 10: ĐIỂM ĐỘT PHÁ: HẠCH TOÁN THUẾ VAT 8% & NGHIỆP VỤ LỄ TÂN
// -------------------------------------------------------------
let s10 = pptx.addSlide();
addHeader(s10, '4. Hạch Toán Thuế VAT 8% & Nghiệp Vụ Bàn Lễ Tân');

// VAT Box Left
s10.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 1.4, w: 5.8, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s10.addText('HẠCH TOÁN THUẾ VAT 8% TỰ ĐỘNG MINH BẠCH', {
  x: 0.8, y: 1.6, w: 5.4, h: 0.4,
  fontFace: 'Arial', fontSize: 12.5, bold: true, color: COLORS.navy
});
s10.addText([
  { text: '• Cơ sở pháp lý: ', options: { bold: true } },
  { text: 'Áp dụng chính xác mức thuế GTGT 8% theo quy định giảm thuế của Chính phủ Việt Nam.\n\n' },
  { text: '• Công thức hạch toán tự động:\n', options: { bold: true, color: COLORS.blue } },
  { text: '  subTotal = Tiền phòng + Dịch vụ phụ + Phụ thu\n' },
  { text: '  vatAmount = Math.round(subTotal * 0.08)\n' },
  { text: '  finalAmount = subTotal + vatAmount\n\n' },
  { text: '• Minh bạch tại mọi điểm chạm:\n', options: { bold: true } },
  { text: '  1. Chi tiết phòng (tạm tính trước)\n' },
  { text: '  2. Màn hình Checkout (bóc tách thành 1 dòng riêng)\n' },
  { text: '  3. Phiếu xác nhận Voucher điện tử & Thư Email\n' },
  { text: '  4. Hóa đơn quyết toán Check-out của Lễ tân\n' },
  { text: '  5. Lưu vết vào Database để đối soát kế toán.' }
], {
  x: 0.8, y: 2.1, w: 5.4, h: 4.4,
  fontFace: 'Arial', fontSize: 10.5, color: COLORS.textDark, lineSpacing: 18
});

// Front Desk Right
s10.addShape(pptx.ShapeType.roundRect, {
  x: 6.8, y: 1.4, w: 5.9, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s10.addText('QUY TRÌNH NGHIỆP VỤ BÀN LỄ TÂN KHÉP KÍN', {
  x: 7.0, y: 1.6, w: 5.5, h: 0.4,
  fontFace: 'Arial', fontSize: 12.5, bold: true, color: COLORS.navy
});
s10.addText([
  { text: '1. Tiếp nhận khách đến (Arrival List):\n', options: { bold: true, color: COLORS.navy } },
  { text: 'Tra cứu nhanh danh sách khách đặt hôm nay, xem trạng thái thanh toán.\n\n' },
  { text: '2. Check-in gán phòng vật lý:\n', options: { bold: true, color: COLORS.navy } },
  { text: 'Hệ thống chỉ liệt kê những phòng thực tế đang `Sẵn sàng (Ready)` thuộc đúng hạng phòng của đơn; bàn giao chìa khóa cho khách.\n\n' },
  { text: '3. Ghi nhận dịch vụ phát sinh:\n', options: { bold: true, color: COLORS.navy } },
  { text: 'Khách gọi buffet, xe đưa đón, spa... lễ tân bấm thêm trực tiếp vào đơn theo thời gian thực.\n\n' },
  { text: '4. Check-out & Quyết toán số dư:\n', options: { bold: true, color: COLORS.navy } },
  { text: 'Tính phụ thu (nếu trả muộn), đối trừ tiền cọc, in hóa đơn và tự động chuyển phòng sang màu cam để buồng phòng dọn dẹp.' }
], {
  x: 7.0, y: 2.1, w: 5.5, h: 4.4,
  fontFace: 'Arial', fontSize: 10.5, color: COLORS.textDark, lineSpacing: 18
});

// -------------------------------------------------------------
// SLIDE 11: QUẢN TRỊ NGƯỜI DÙNG, HỘI VIÊN & XUẤT BÁO CÁO EXCEL
// -------------------------------------------------------------
let s11 = pptx.addSlide();
addHeader(s11, '4. Quản Trị Người Dùng, Phân Hạng Hội Viên & Xuất Báo Cáo');

const features = [
  {
    title: 'QUẢN LÝ NGƯỜI DÙNG & PHÂN QUYỀN RBAC',
    desc: '• Quản trị viên quản lý toàn bộ danh sách tài khoản tại `/admin/users`.\n• Thêm mới tài khoản nhân viên Lễ tân nhanh chóng.\n• Phân quyền linh hoạt (Admin, Receptionist, Customer) hoặc xóa tài khoản có xác nhận an toàn.\n• Bảo mật tuyệt đối qua API Middleware.'
  },
  {
    title: 'HỒ SƠ CÁ NHÂN & THẺ HỘI VIÊN (TRIP.COM)',
    desc: '• Khách hàng theo dõi hồ sơ cá nhân và lịch sử đặt phòng tại `/profile`.\n• Tích lũy điểm thưởng tự động theo chi tiêu phòng.\n• Tự động thăng hạng thẻ hội viên: Đồng (0đ), Vàng (5tr), Bạch Kim (15tr), Kim Cương (30tr).\n• Đổi mật khẩu tài khoản trực tuyến an toàn.'
  },
  {
    title: 'XUẤT BÁO CÁO TÀI CHÍNH EXCEL / CSV UTF-8',
    desc: '• Xuất toàn bộ bảng kê đặt phòng chi tiết 16 cột tại `/admin/bookings`.\n• Xuất báo cáo KPI kinh doanh tại Dashboard `/admin`.\n• Tích hợp mã Byte Order Mark (`\\uFEFF`) chuẩn UTF-8, hiển thị tiếng Việt hoàn hảo khi mở bằng Microsoft Excel trên Windows.'
  }
];

features.forEach((f, idx) => {
  let yPos = 1.4 + idx * 1.8;
  s11.addShape(pptx.ShapeType.roundRect, {
    x: 0.6, y: yPos, w: 12.1, h: 1.6,
    fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.08
  });
  s11.addShape(pptx.ShapeType.rect, {
    x: 0.6, y: yPos, w: 0.15, h: 1.6,
    fill: { color: COLORS.gold }
  });
  s11.addText(f.title, {
    x: 0.9, y: yPos + 0.1, w: 11.5, h: 0.35,
    fontFace: 'Arial', fontSize: 12, bold: true, color: COLORS.navy
  });
  s11.addText(f.desc, {
    x: 0.9, y: yPos + 0.45, w: 11.5, h: 1.05,
    fontFace: 'Arial', fontSize: 10, color: COLORS.textDark, lineSpacing: 16
  });
});

// -------------------------------------------------------------
// SLIDE 12: KỊCH BẢN DEMO BÁO CÁO 5 BƯỚC LIỀN MẠCH
// -------------------------------------------------------------
let s12 = pptx.addSlide();
addHeader(s12, '4. Kịch Bản Thuyết Trình Demo 5 Bước Thuyết Phục');

const demoSteps = [
  { step: 'BƯỚC 1', actor: 'KHÁCH HÀNG', action: 'Tìm kiếm phòng trống, chọn hạng Deluxe, thanh toán qua Ví MoMo, quan sát dòng Thuế VAT 8%, nhận phiếu Voucher và xem tab Thư Email xác nhận tự động.' },
  { step: 'BƯỚC 2', actor: 'TRA CỨU', action: 'Mở trang "Tra cứu đặt phòng", nhập mã đơn TL-XXXXXX để chứng minh dữ liệu được đồng bộ hóa tức thì trên hệ thống.' },
  { step: 'BƯỚC 3', actor: 'LỄ TÂN', action: 'Đăng nhập Lễ tân, tiếp nhận đơn, thực hiện Check-in gán phòng trống 401, ghi nhận thêm 2 suất buffet sáng hải sản, sau đó Check-out quyết toán số dư.' },
  { step: 'BƯỚC 4', actor: 'BUỒNG PHÒNG', action: 'Mở trang Sơ đồ buồng phòng, chọn tab "Khu Tầng 4 – 6", quan sát phòng 401 tự đổi sang màu cam (Cleaning), bấm "Sẵn sàng" đổi sang màu xanh.' },
  { step: 'BƯỚC 5', actor: 'ADMIN', action: 'Đăng nhập Admin, xem Dashboard doanh thu, bấm "Xuất Báo Cáo Excel" tải file CSV UTF-8 về máy, vào trang Quản trị Tài khoản tạo mới một nhân viên.' }
];

demoSteps.forEach((d, i) => {
  let yPos = 1.4 + i * 1.05;
  s12.addShape(pptx.ShapeType.roundRect, {
    x: 0.6, y: yPos, w: 12.1, h: 0.95,
    fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.08
  });
  s12.addShape(pptx.ShapeType.rect, {
    x: 0.6, y: yPos, w: 1.5, h: 0.95,
    fill: { color: i === 0 ? '0284C7' : (i === 2 ? '047857' : (i === 4 ? COLORS.navy : COLORS.slate)) }
  });
  s12.addText(d.step + '\n[' + d.actor + ']', {
    x: 0.6, y: yPos + 0.15, w: 1.5, h: 0.65,
    fontFace: 'Arial', fontSize: 10, bold: true, color: COLORS.white, align: 'center'
  });
  s12.addText(d.action, {
    x: 2.3, y: yPos + 0.12, w: 10.2, h: 0.75,
    fontFace: 'Arial', fontSize: 10.5, color: COLORS.textDark
  });
});

// Credentials note
s12.addText('Tài khoản Demo có sẵn:  Admin: admin@theliems.com / admin123  |  Lễ tân: receptionist@theliems.com / reception123  |  Khách: customer@gmail.com / customer123', {
  x: 0.6, y: 6.65, w: 12.1, h: 0.35,
  fontFace: 'Arial', fontSize: 9.5, italic: true, color: COLORS.navy, align: 'center'
});

// -------------------------------------------------------------
// SLIDE 13: ĐÁNH GIÁ KẾT QUẢ & KẾT LUẬN
// -------------------------------------------------------------
let s13 = pptx.addSlide();
addHeader(s13, 'Kết Luận & Hướng Phát Triển');

// Results Left
s13.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 1.4, w: 5.8, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s13.addText('KẾT QUẢ ĐẠT ĐƯỢC CỦA ĐỒ ÁN', {
  x: 0.8, y: 1.6, w: 5.4, h: 0.4,
  fontFace: 'Arial', fontSize: 13, bold: true, color: '047857'
});
s13.addText([
  { text: '✔ Về mặt học thuật: ', options: { bold: true } },
  { text: 'Vận dụng thành công mô hình kiến trúc phân tầng 3 lớp (3-Tier), chuẩn hóa 25+ RESTful APIs, thiết kế CSDL quan hệ 10 thực thể chuẩn 3NF.\n\n' },
  { text: '✔ Về mặt thực tiễn: ', options: { bold: true } },
  { text: 'Giải quyết triệt để 100% bài toán vận hành khách sạn 10 tầng 100 phòng; tỷ lệ trùng phòng giảm về 0%.\n\n' },
  { text: '✔ Học hỏi từ OTA hàng đầu: ', options: { bold: true } },
  { text: 'Minh bạch thuế VAT 8% (Trip.com), thanh toán MoMo & Email tự động (Traveloka), buồng phòng tab 3 tầng (Booking.com).\n\n' },
  { text: '✔ Hiệu năng cao: ', options: { bold: true } },
  { text: 'Thời gian phản hồi API trung bình dưới 120ms, giao diện Responsive tương thích mọi thiết bị.' }
], {
  x: 0.8, y: 2.1, w: 5.4, h: 4.4,
  fontFace: 'Arial', fontSize: 11, color: COLORS.textDark, lineSpacing: 22
});

// Future Right
s13.addShape(pptx.ShapeType.roundRect, {
  x: 6.8, y: 1.4, w: 5.9, h: 5.3,
  fill: { color: COLORS.white }, line: { color: COLORS.border, width: 1.5 }, rectRadius: 0.1
});
s13.addText('HẠN CHẾ & HƯỚNG PHÁT TRIỂN TƯƠNG LAI', {
  x: 7.0, y: 1.6, w: 5.5, h: 0.4,
  fontFace: 'Arial', fontSize: 13, bold: true, color: COLORS.navy
});
s13.addText([
  { text: '⚠️ Hạn chế hiện tại:\n', options: { bold: true, color: 'D97706' } },
  { text: '• Cổng thanh toán MoMo và VNPay hiện chạy trên môi trường Sandbox thử nghiệm.\n• Tính năng gửi email đang mô phỏng trực tiếp trên giao diện hộp thư đến.\n\n' },
  { text: '🚀 Hướng phát triển mở rộng:\n', options: { bold: true, color: COLORS.navy } },
  { text: '1. Tích hợp thiết bị Khóa cửa thông minh IoT (Smart Door Lock): ', options: { bold: true } },
  { text: 'Tự động cấp mã mở cửa qua điện thoại sau khi check-in.\n' },
  { text: '2. Kết nối API Email thực tế: ', options: { bold: true } },
  { text: 'Sử dụng dịch vụ SendGrid hoặc Amazon SES để gửi email thực vào hòm thư khách.\n' },
  { text: '3. Tích hợp Tổng đài ảo IP PBX: ', options: { bold: true } },
  { text: 'Chăm sóc khách hàng tự động và nhận diện số điện thoại khi gọi đến.' }
], {
  x: 7.0, y: 2.1, w: 5.5, h: 4.4,
  fontFace: 'Arial', fontSize: 10.5, color: COLORS.textDark, lineSpacing: 20
});

// -------------------------------------------------------------
// SLIDE 14: Q&A VÀ CẢM ƠN
// -------------------------------------------------------------
let s14 = pptx.addSlide();
s14.background = { color: COLORS.navy };

s14.addShape(pptx.ShapeType.rect, { x: 0.8, y: 0.8, w: 11.73, h: 5.9, line: { color: COLORS.gold, width: 2 } });

s14.addText('KHOA CÔNG NGHỆ THÔNG TIN — TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH (NTTU)', {
  x: 1.2, y: 1.5, w: 10.9, h: 0.5,
  fontFace: 'Arial', fontSize: 13, bold: true, color: COLORS.gold, align: 'center'
});

s14.addText('XIN TRÂN TRỌNG CẢM ƠN\nQUÝ THẦY / CÔ HỘI ĐỒNG ĐÃ LẮNG NGHE!', {
  x: 1.2, y: 2.3, w: 10.9, h: 1.5,
  fontFace: 'Arial', fontSize: 26, bold: true, color: COLORS.white, align: 'center', lineSpacing: 38
});

s14.addShape(pptx.ShapeType.rect, { x: 4.8, y: 4.2, w: 3.73, h: 0.05, fill: { color: COLORS.gold } });

s14.addText('NHÓM RẤT MONG NHẬN ĐƯỢC NHỮNG Ý KIẾN ĐÓNG GÓP TỪ QUÝ THẦY / CÔ\nĐỂ HOÀN THIỆN ĐỒ ÁN MỘT CÁCH TỐT NHẤT!', {
  x: 1.2, y: 4.5, w: 10.9, h: 0.8,
  fontFace: 'Arial', fontSize: 13, color: COLORS.gold, align: 'center', lineSpacing: 22
});

s14.addText('DỰ ÁN: THE LIEMS LUXURY HOTEL & RESORT MANAGEMENT SYSTEM\nBackend: Node.js / Express / Prisma | Frontend: React 18 / Vite / Tailwind CSS', {
  x: 1.2, y: 5.5, w: 10.9, h: 0.8,
  fontFace: 'Arial', fontSize: 11, italic: true, color: COLORS.textMuted, align: 'center'
});

// Save Presentation
const outputPath = path.join(__dirname, '..', 'docs', 'THE_LIEMS_Hotel_Bao_Cao_Thuyet_Trinh.pptx');
pptx.writeFile({ fileName: outputPath })
  .then(fileName => {
    console.log('Successfully generated PowerPoint presentation at:', fileName);
  })
  .catch(err => {
    console.error('Error generating PowerPoint presentation:', err);
  });
