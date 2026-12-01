# THIẾT KẾ KIẾN TRÚC HỆ THỐNG VÀ TÀI LIỆU API
## HỆ THỐNG QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS"

---

## 1. Mô hình Kiến trúc Phân tầng (Layered Architecture)

Hệ thống được thiết kế theo mô hình **Client - Server RESTful API** tách biệt hoàn toàn:

```
[ Frontend: React + Vite + Tailwind CSS ]
           │ (HTTPS / JSON REST API)
           ▼
[ API Gateway / Express Middlewares ]
  ├── CORS Handler
  ├── JWT Auth Middleware (Verify Token & Role Checking)
  └── Global Error Handler
           │
           ▼
[ Controller Layer ]
  ├── AuthController
  ├── RoomController
  ├── BookingController
  ├── ServiceController
  ├── PaymentController
  └── ReportController
           │
           ▼
[ Service & Business Logic Layer ]
  ├── Availability Engine (Thuật toán kiểm tra lịch phòng không chồng lấn)
  ├── Pricing & Surcharge Calculator
  └── Booking Code Generator
           │
           ▼
[ Data Access Layer (Prisma ORM) ]
           │
           ▼
[ Database: SQLite (dev.db) ]
```

---

## 2. Danh mục RESTful API Endpoints

### 2.1. Xác thực & Tài khoản (Authentication)
- `POST /api/auth/register` : Đăng ký tài khoản khách hàng mới.
- `POST /api/auth/login` : Đăng nhập hệ thống (sinh JWT token).
- `GET /api/auth/profile` : Lấy thông tin tài khoản đang đăng nhập (kèm Role).

### 2.2. Danh mục Loại phòng & Tìm kiếm (Rooms & Availability)
- `GET /api/rooms` : Lấy danh sách tất cả loại phòng đang mở bán (hỗ trợ lọc theo số người, tiện nghi, mức giá).
- `GET /api/rooms/search?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&adults=X&children=Y` : Tìm phòng khả dụng theo khoảng ngày cụ thể.
- `GET /api/rooms/:id` : Lấy chi tiết thông tin loại phòng, danh sách tiện nghi và phòng vật lý liên kết.
- `POST /api/rooms` *(Admin)* : Thêm mới một loại phòng.
- `PUT /api/rooms/:id` *(Admin)* : Cập nhật thông tin loại phòng.
- `DELETE /api/rooms/:id` *(Admin)* : Ngừng kinh doanh/xóa loại phòng.

### 2.3. Phòng vật lý & Trạng thái buồng phòng (Physical Rooms)
- `GET /api/physical-rooms` *(Receptionist/Admin)* : Lấy danh sách tất cả số phòng (101, 102...) theo tầng và trạng thái.
- `PUT /api/physical-rooms/:id/status` *(Receptionist/Admin)* : Đổi trạng thái phòng (`READY`, `CLEANING`, `MAINTENANCE`).
- `POST /api/physical-rooms` *(Admin)* : Thêm số phòng mới.

### 2.4. Đặt phòng (Bookings)
- `POST /api/bookings` : Tạo đơn đặt phòng mới (Hỗ trợ cả Guest và Logged-in User).
- `GET /api/bookings/lookup?code=TL-XXXXXX&emailOrPhone=...` : Tra cứu đơn đặt phòng công khai.
- `GET /api/bookings/my-bookings` *(Customer)* : Lấy danh sách lịch sử đặt phòng của tài khoản đang đăng nhập.
- `GET /api/bookings` *(Receptionist/Admin)* : Danh sách toàn bộ đơn đặt phòng (hỗ trợ lọc theo trạng thái).
- `GET /api/bookings/:id` *(Receptionist/Admin)* : Lấy chi tiết đơn đặt phòng.
- `PUT /api/bookings/:id/cancel` : Hủy đặt phòng (áp dụng chính sách hủy 48h).
- `PUT /api/bookings/:id/assign-room` *(Receptionist)* : Gán số phòng cụ thể cho đơn phòng.
- `PUT /api/bookings/:id/check-in` *(Receptionist)* : Thực hiện nhận phòng.
- `PUT /api/bookings/:id/check-out` *(Receptionist)* : Thực hiện trả phòng và quyết toán hóa đơn.

### 2.5. Dịch vụ phụ & Tiện nghi (Extra Services)
- `GET /api/services` : Lấy danh mục dịch vụ phụ có tính phí (buffet sáng, giặt ủi, đưa đón, spa...).
- `POST /api/services` *(Admin)* : Thêm dịch vụ phụ mới.
- `POST /api/bookings/:id/services` *(Receptionist)* : Thêm dịch vụ khách đã dùng vào đơn phòng.

### 2.6. Thanh toán & Cổng mô phỏng (Payments)
- `POST /api/payments/create-intent` : Tạo giao dịch thanh toán trực tuyến mô phỏng (VNPay Sandbox / Ví MoMo / QR Pay).
- `POST /api/payments/confirm` : Callback/Webhook xác nhận giao dịch thanh toán thành công.

### 2.7. Báo cáo & Thống kê (Reports & Analytics)
- `GET /api/reports/dashboard` *(Admin)* : Thống kê tổng số lượt đặt, doanh thu thực thu, doanh thu dự kiến, công suất phòng, danh sách phòng cần dọn.
- `GET /api/reports/revenue-chart` *(Admin)* : Dữ liệu biểu đồ doanh thu theo ngày/tháng.
