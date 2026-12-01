# Kế hoạch Triển khai Website Quản lý Dịch vụ Đặt thuê Phòng Khách sạn "THE LIEMS"

Tài liệu thiết kế và kế hoạch hiện thực hệ thống website dựa trên kết quả khảo sát từ file `Phieu_khao_sat_Quan_ly_dat_phong_khach_san.xlsm` và các quyết định kỹ thuật đã thống nhất qua phỏng vấn.

---

## 1. Goal Description
Xây dựng một hệ thống website quản lý đặt phòng khách sạn hoàn chỉnh cho **THE LIEMS Hotel** nhằm giải quyết các bài toán nghiệp vụ:
- Cho phép khách hàng tìm kiếm phòng theo ngày, số lượng khách, xem ảnh, giá, chính sách và tiện nghi.
- Đặt phòng nhanh (Guest checkout) hoặc đặt phòng qua tài khoản; ngăn chặn tình trạng đặt trùng phòng (double booking).
- Tích hợp phương thức thanh toán linh hoạt: Thanh toán tại khách sạn và Cổng thanh toán trực tuyến mô phỏng (VNPay Sandbox / QR Pay).
- Tra cứu đơn đặt phòng qua Mã đặt phòng (Booking Code) và Email/SĐT.
- Cổng Dashboard quản trị phân quyền cho **Lễ tân (Receptionist)** (quản lý đặt phòng, check-in, check-out, gán phòng 101/102..., thêm dịch vụ phát sinh, trạng thái dọn dẹp) và **Quản trị viên (Admin)** (quản lý danh mục phòng, giá, tiện nghi, dịch vụ, tài khoản nhân viên, báo cáo doanh thu và công suất phòng).

---

## 2. User Review Required

> [!IMPORTANT]
> **Bộ công nghệ và kiến trúc đã thống nhất:**
> - **Backend:** Node.js + Express RESTful API, ORM Prisma với cơ sở dữ liệu SQLite (chạy nhẹ, độc lập, không cần cài đặt SQL Server phức tạp, dễ dàng kiểm thử và nộp bài).
> - **Frontend:** React (Vite) + Tailwind CSS + Lucide Icons (giao diện hiện đại, tối giản, màu xanh navy / be sang trọng chuẩn phong cách khách sạn Booking.com/Agoda).
> - **Cơ chế phòng:** Khách đặt theo Loại phòng (Room Type), hệ thống kiểm tra tồn phòng theo ngày; khi Check-in / Xác nhận, hệ thống hoặc Lễ tân sẽ gán số phòng cụ thể (101, 102...).
> - **Thanh toán:** Tích hợp thanh toán tại khách sạn + Cổng mô phỏng VNPay Sandbox / QR Code có kiểm tra và cập nhật trạng thái tự động.

---

## 3. Kiến trúc Hệ thống & Cơ sở dữ liệu (ERD)

### 3.1. Sơ đồ Quan hệ Thực thể (ERD)

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "places"
    ROOM_TYPES ||--|{ ROOMS : "categorizes"
    ROOM_TYPES ||--o{ ROOM_TYPE_AMENITIES : "has"
    AMENITIES ||--o{ ROOM_TYPE_AMENITIES : "included_in"
    BOOKINGS ||--|{ BOOKING_ITEMS : "contains"
    ROOM_TYPES ||--o{ BOOKING_ITEMS : "booked_as"
    ROOMS ||--o{ BOOKING_ITEMS : "assigned_to"
    BOOKINGS ||--o{ PAYMENTS : "paid_by"
    BOOKINGS ||--o{ SERVICE_ORDERS : "incurs"
    EXTRA_SERVICES ||--o{ SERVICE_ORDERS : "used_in"

    USERS {
        int id PK
        string email UK
        string phone
        string password
        string full_name
        string role "ADMIN | RECEPTIONIST | CUSTOMER"
        datetime created_at
    }

    ROOM_TYPES {
        int id PK
        string name
        string slug UK
        text description
        float base_price
        int capacity_adults
        int capacity_children
        string bed_type
        float room_size
        string images "JSON array"
        boolean is_active
    }

    ROOMS {
        int id PK
        string room_number UK
        int room_type_id FK
        int floor
        string operational_status "READY | CLEANING | MAINTENANCE"
        text notes
    }

    AMENITIES {
        int id PK
        string name
        string icon
        string category
    }

    ROOM_TYPE_AMENITIES {
        int room_type_id PK, FK
        int amenity_id PK, FK
    }

    BOOKINGS {
        int id PK
        string booking_code UK
        int user_id FK "nullable for guest"
        string customer_name
        string customer_email
        string customer_phone
        date check_in_date
        date check_out_date
        int adults
        int children
        string status "PENDING | CONFIRMED | CHECKED_IN | CHECKED_OUT | CANCELLED"
        float total_room_amount
        float total_service_amount
        float final_amount
        string payment_status "UNPAID | PARTIAL | PAID | REFUNDED"
        text special_requests
        datetime created_at
    }

    BOOKING_ITEMS {
        int id PK
        int booking_id FK
        int room_type_id FK
        int room_id FK "nullable until assigned"
        int quantity
        float unit_price
        int nights
    }

    EXTRA_SERVICES {
        int id PK
        string name
        string unit "person | room | time"
        float price
        text description
        boolean is_active
    }

    SERVICE_ORDERS {
        int id PK
        int booking_id FK
        int extra_service_id FK
        int quantity
        float unit_price
        float total_price
        datetime ordered_at
        string recorded_by
    }

    PAYMENTS {
        int id PK
        int booking_id FK
        string payment_method "HOTEL_PAY | VNPAY_SIMULATOR | QR_TRANSFER"
        float amount
        string status "PENDING | SUCCESS | FAILED"
        string transaction_code
        datetime paid_at
    }
```

---

## 4. Proposed Changes

Dự án được cấu trúc thành 2 thư mục rõ ràng theo mô hình Client-Server:
```
D:\Embe\KT&THHT\
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── roomController.js
│   │   │   ├── bookingController.js
│   │   │   ├── serviceController.js
│   │   │   ├── paymentController.js
│   │   │   └── reportController.js
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── roomRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── serviceRoutes.js
│   │   │   ├── paymentRoutes.js
│   │   │   └── reportRoutes.js
│   │   ├── services/
│   │   │   └── availabilityService.js
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   └── app.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── client.js
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Footer.jsx
    │   │   ├── SearchBar.jsx
    │   │   ├── RoomCard.jsx
    │   │   ├── BookingModal.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── HomePage.jsx
    │   │   ├── RoomsPage.jsx
    │   │   ├── RoomDetailPage.jsx
    │   │   ├── BookingLookupPage.jsx
    │   │   ├── CheckoutPage.jsx
    │   │   ├── PaymentCallbackPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── MyBookingsPage.jsx
    │   │   └── admin/
    │   │       ├── AdminDashboard.jsx
    │   │       ├── RoomManagement.jsx
    │   │       ├── BookingManagement.jsx
    │   │       ├── CheckInCheckOut.jsx
    │   │       ├── ServiceManagement.jsx
    │   │       └── RevenueReports.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

### Chi tiết các phân hệ chức năng:

#### Phân hệ 1: Khách hàng (Public & Guest / Customer)
- **Trang chủ (Home):** Banner phong cách THE LIEMS Luxury, thanh tìm phòng nhanh (Ngày nhận/trả, số khách), các loại phòng nổi bật, tiện ích khách sạn (hồ bơi, spa, ẩm thực), lý do chọn THE LIEMS.
- **Tìm kiếm & Bộ lọc (Rooms):** Lọc theo khoảng giá, số người, tiện nghi (Wifi, view biển, bồn tắm...). Kiểm tra ngày nhận < ngày trả và chỉ hiển thị phòng còn trống trong toàn bộ thời gian lưu trú.
- **Chi tiết phòng (Room Detail):** Thư viện ảnh, mô tả chi tiết, tiện nghi, chính sách nhận/trả phòng (14:00 check-in, 12:00 check-out), chính sách hủy phòng.
- **Quy trình Đặt phòng (Checkout):**
  - Nhập thông tin liên hệ (Họ tên, SĐT, Email, Yêu cầu đặc biệt).
  - Chọn phương thức thanh toán: Thanh toán tại khách sạn hoặc Cổng thanh toán mô phỏng VNPay Sandbox / QR Pay.
  - Sinh mã đặt phòng duy nhất dạng `TL-XXXXXX`.
- **Tra cứu đơn đặt phòng (Booking Lookup):** Khách tra cứu trực tiếp bằng Mã đặt phòng + Email/SĐT để xem trạng thái phòng, tải/xem biên lai hoặc gửi yêu cầu hủy.
- **Tài khoản cá nhân:** Đăng ký, đăng nhập JWT, quản lý lịch sử các lần đặt phòng.

#### Phân hệ 2: Lễ tân (Receptionist)
- **Quản lý Đặt phòng (Bookings):** Danh sách đặt phòng theo trạng thái (Chờ xác nhận, Đã xác nhận, Đang ở, Đã trả, Đã hủy).
- **Thủ tục Check-in (Nhận phòng):**
  - Gán số phòng thực tế (ví dụ: gán phòng 201 cho đơn đặt Deluxe) từ danh sách phòng đang sẵn sàng (READY).
  - Cập nhật trạng thái sang `CHECKED_IN`, trạng thái phòng chuyển sang `OCCUPIED`.
- **Quản lý Dịch vụ phát sinh (Extra Services):** Thêm món ăn, giặt ủi, minibar, đưa đón... vào hóa đơn phòng đang lưu trú.
- **Thủ tục Check-out (Trả phòng) & Thanh toán:**
  - Tổng hợp tiền phòng + dịch vụ phát sinh.
  - Thu tiền còn lại (nếu chưa thanh toán đủ), xuất hóa đơn thanh toán.
  - Chuyển trạng thái phòng sang `CLEANING` (Cần dọn dẹp).
- **Quản lý Tình trạng phòng (Room Grid):** Lễ tân theo dõi sơ đồ các phòng (101, 102...) theo tầng, đổi trạng thái giữa Sẵn sàng (Ready) <-> Đang dọn (Cleaning) <-> Bảo trì (Maintenance).

#### Phân hệ 3: Quản trị viên (Admin)
- **Quản lý Danh mục Phòng & Tiện nghi:** Thêm, sửa, xóa loại phòng, giá cơ bản, sức chứa, ảnh đại diện, bật/tắt kinh doanh.
- **Quản lý Phòng vật lý:** Thêm số phòng theo tầng, gán loại phòng.
- **Quản lý Dịch vụ phụ:** Thêm/sửa danh mục dịch vụ phụ và đơn giá.
- **Quản lý Tài khoản:** Tạo và phân quyền tài khoản (Lễ tân, Quản trị viên).
- **Báo cáo & Thống kê (Dashboard Analytics):**
  - Biểu đồ doanh thu theo ngày/tháng (phân biệt tiền thực thu và tổng giá trị đặt phòng).
  - Thống kê công suất sử dụng phòng (Occupancy Rate).
  - Top loại phòng được đặt nhiều nhất.

---

## 5. Dữ liệu Mẫu (Seeding Data)

Khởi tạo sẵn dữ liệu hoàn chỉnh cho khách sạn **THE LIEMS**:
- **3 Tài khoản demo:**
  - Admin: `admin@theliems.com` / `admin123`
  - Lễ tân: `receptionist@theliems.com` / `reception123`
  - Khách hàng: `customer@gmail.com` / `customer123`
- **4 Loại phòng chuẩn 4-5 sao:**
  - *Standard King Room*: 650.000đ/đêm (2 người lớn, 1 giường King, 28m²)
  - *Deluxe City View*: 1.150.000đ/đêm (2 người lớn + 1 trẻ em, ban công ngắm phố, 36m²)
  - *Executive Ocean Suite*: 2.200.000đ/đêm (2 người lớn + 2 trẻ em, bồn tắm nằm cao cấp, phòng khách riêng, 52m²)
  - *President Family Villa*: 3.800.000đ/đêm (4 người lớn + 2 trẻ em, 2 phòng ngủ, minibar miễn phí, 80m²)
- **12 Phòng vật lý cụ thể:** 101, 102, 103, 201, 202, 203, 301, 302, 303, 401, 402, 403.
- **Các dịch vụ phụ:** Buffet sáng hải sản, Giặt ủi cao cấp, Đưa đón sân bay, Spa & Massage, Thuê xe máy.
- **Một số đơn đặt phòng mẫu:** Có đầy đủ các trạng thái để test ngay trang Quản trị và Lễ tân.

---

## 6. Verification Plan

### 6.1. Automated Verification
- Chạy script kiểm thử Backend API bằng Node.js script:
  - Test luồng đăng ký / đăng nhập và sinh JWT token.
  - Test API tìm kiếm phòng trống theo khoảng ngày.
  - Test logic chặn trùng phòng (Overlapping booking conflict).
  - Test tạo đơn đặt phòng thành công và tính đúng tổng tiền.
  - Test gán phòng và ghi nhận thanh toán.

### 6.2. Manual Verification
- Mở website trên trình duyệt:
  1. Trải nghiệm luồng Khách hàng: Tìm kiếm phòng theo ngày -> Xem chi tiết phòng -> Đặt phòng (Guest) -> Thử thanh toán mô phỏng -> Nhận mã đặt phòng.
  2. Tra cứu đơn hàng bằng mã vừa tạo.
  3. Đăng nhập tài khoản Lễ tân: Xem đơn đặt phòng mới -> Thực hiện nhận phòng (Check-in), gán số phòng 201 -> Thêm dịch vụ giặt ủi -> Thực hiện trả phòng (Check-out) và in/xem hóa đơn.
  4. Đăng nhập tài khoản Admin: Kiểm tra biểu đồ doanh thu, danh sách phòng, danh mục dịch vụ.
