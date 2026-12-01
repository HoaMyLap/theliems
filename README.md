# ĐỒ ÁN MÔN HỌC: KIẾN TRÚC VÀ TÍCH HỢP HỆ THỐNG (KT&THHT)
## ĐỀ TÀI: WEBSITE QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS HOTEL & RESORT"

> **Đơn vị đào tạo:** Khoa Công nghệ Thông tin — Trường Đại học Nguyễn Tất Thành (NTTU)  
> **Doanh nghiệp ứng dụng:** THE LIEMS Luxury Hotel & Resort  
> **Địa chỉ:** 331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM  
> **Hotline:** 1900 6868 - (0236) 3888 999  
> **Email:** reservation@theliems.com  

---

## 1. Giới thiệu tổng quan (Overview)

Hệ thống Website Quản lý Dịch vụ Đặt thuê phòng khách sạn **THE LIEMS** được thiết kế và xây dựng theo chuẩn mô hình kiến trúc phân tầng 3 lớp (3-Tier Layered Architecture). Hệ thống giải quyết trọn vẹn bài toán vận hành khách sạn tiêu chuẩn 5 sao:
1. **Dành cho Khách hàng (Client Portal):** Tìm kiếm, lọc phòng theo ngày Check-in/Check-out, số khách, xem chi tiết tiện nghi, đặt phòng trực tuyến (hỗ trợ cả khách vãng lai và thành viên), thanh toán đa kênh (MoMo, VNPay, VietQR, tiền mặt), tra cứu mã đơn hàng và tự động nhận phiếu xác nhận điện tử / Email xác nhận.
2. **Dành cho Nhân viên Lễ tân (Reception Desk):** Quản lý tình trạng phòng 10 tầng, làm thủ tục Check-in (gán số phòng cụ thể), ghi nhận dịch vụ phát sinh trong quá trình khách lưu trú, làm thủ tục Check-out trả phòng, tính phụ thu và quyết toán số dư (bao gồm 8% thuế VAT).
3. **Dành cho Quản trị viên (Admin Portal):** Theo dõi báo cáo tài chính thời gian thực (doanh thu thực thu, giá trị đặt dự kiến, công suất phòng), quản lý sơ đồ 100 phòng phân bổ trên 10 tầng, quản lý danh mục dịch vụ phụ, quản trị tài khoản & phân quyền người dùng, xuất dữ liệu báo cáo ra file Excel / CSV.

---

## 2. Công nghệ sử dụng (Tech Stack)

### Backend (RESTful API Server)
- **Runtime:** Node.js (v18+) & Express.js.
- **ORM & Database:** Prisma ORM kết nối SQLite (`dev.db`) gọn nhẹ, dễ dàng đóng gói và chấm bài ngoại tuyến không phụ thuộc cài đặt máy chủ SQL nặng.
- **Authentication & Security:** JSON Web Token (JWT), `bcryptjs` (salt rounds = 10) mã hóa mật khẩu một chiều, Middleware phân quyền theo Role (`ADMIN`, `RECEPTIONIST`, `CUSTOMER`).

### Frontend (Single Page Application)
- **Framework & Tooling:** React 18, Vite (tốc độ biên dịch cực nhanh).
- **Styling & UI:** Tailwind CSS, Lucide React Icons.
- **Routing & State:** React Router v6, React Context API (`AuthContext`).
- **HTTP Client:** Axios với Interceptor tự động gán Bearer Token.

---

## 3. Cấu trúc Tòa nhà & Dữ liệu Khách sạn

Khách sạn được cấu trúc chính xác theo quy mô: **10 Tầng — 100 Phòng vật lý (10 phòng/tầng)**:

| Tầng | Dải số phòng | Số lượng | Hạng phòng phân bổ | Giá niêm yết |
| :--- | :--- | :---: | :--- | :--- |
| **Tầng 1** | `101` $\rightarrow$ `110` | 10 phòng | **Standard King Room** | 650.000 đ/đêm |
| **Tầng 2** | `201` $\rightarrow$ `210` | 10 phòng | **Standard King Room** | 650.000 đ/đêm |
| **Tầng 3** | `301` $\rightarrow$ `310` | 10 phòng | **Standard King Room** | 650.000 đ/đêm |
| **Tầng 4** | `401` $\rightarrow$ `410` | 10 phòng | **Deluxe City View** | 1.150.000 đ/đêm |
| **Tầng 5** | `501` $\rightarrow$ `510` | 10 phòng | **Deluxe City View** | 1.150.000 đ/đêm |
| **Tầng 6** | `601` $\rightarrow$ `610` | 10 phòng | **Deluxe City View** | 1.150.000 đ/đêm |
| **Tầng 7** | `701` $\rightarrow$ `710` | 10 phòng | **Executive Ocean Suite** | 2.200.000 đ/đêm |
| **Tầng 8** | `801` $\rightarrow$ `810` | 10 phòng | **Executive Ocean Suite** | 2.200.000 đ/đêm |
| **Tầng 9** | `901` $\rightarrow$ `910` | 10 phòng | **President Family Villa** | 3.800.000 đ/đêm |
| **Tầng 10** | `1001` $\rightarrow$ `1010` | 10 phòng | **President Penthouse Suite** | 3.800.000 đ/đêm |
| **Tổng cộng** | **10 Tầng** | **100 phòng** | **4 Hạng phòng** | — |

- **5 Dịch vụ phụ cấu hình sẵn:**
  1. Buffet sáng hải sản quốc tế (180.000 đ/suất).
  2. Đưa đón sân bay 2 chiều xe riêng Sedona/Fortuner (350.000 đ/chuyến).
  3. Liệu trình Spa & Massage toàn thân 60p (450.000 đ/lượt).
  4. Giặt ủi lấy nhanh trong 4 giờ (70.000 đ/kg).
  5. Thuê xe máy tay ga tự lái (150.000 đ/ngày).

---

## 4. Tài khoản Demo dùng thử (Demo Accounts)

Hệ thống tích hợp sẵn nút bấm **1-chạm đăng nhập nhanh** tại trang `/login`:

| Nhóm quyền | Email đăng nhập | Mật khẩu | Quyền hạn trong hệ thống |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@theliems.com` | `admin123` | Toàn quyền hệ thống: Báo cáo Dashboard, Sơ đồ 100 phòng, Quản lý đặt phòng, Quản lý dịch vụ, Quản lý người dùng, Xuất Excel. |
| **Lễ tân (Receptionist)** | `receptionist@theliems.com` | `reception123` | Bàn Lễ tân tiếp đón, Check-in gán phòng, ghi nhận dịch vụ phát sinh, Check-out quyết toán hóa đơn, sơ đồ phòng. |
| **Khách hàng (Customer)** | `customer@gmail.com` | `customer123` | Đặt phòng, xem lịch sử chuyến đi, quản lý hủy phòng trước 48h, cập nhật hồ sơ & xem hạng hội viên. |

> Khách vãng lai (**Guest**) cũng có thể đặt phòng và tra cứu đơn trực tiếp mà **không bắt buộc phải đăng nhập**.

---

## 5. Hướng dẫn Khởi chạy Hệ thống (Quick Start)

### Yêu cầu tiên quyết
- Cài đặt **Node.js** (khuyến nghị phiên bản 18 trở lên).

### Bước 1: Khởi chạy Backend API Server
Mở một cửa sổ Terminal:
```bash
cd backend
npm install
node prisma/seed.js   # Khởi tạo cơ sở dữ liệu mẫu 10 tầng 100 phòng
node src/app.js       # Máy chủ khởi động tại: http://localhost:5000
```

### Bước 2: Khởi chạy Frontend React App
Mở cửa sổ Terminal thứ hai:
```bash
cd frontend
npm install
npm run dev           # Giao diện khởi động tại: http://localhost:5173
```

---

## 6. Các tính năng cốt lõi nổi bật (Core Features)

1. **Tính toán thuế VAT 8% đồng bộ:**
   - Công thức: `vatAmount = Math.round(subTotal * 0.08)`.
   - Hiển thị minh bạch tại: Chi tiết phòng $\rightarrow$ Trang Đặt phòng $\rightarrow$ Phiếu xác nhận điện tử $\rightarrow$ Màn hình quyết toán trả phòng của Lễ tân $\rightarrow$ Lưu trường `vatAmount` vào Database.
2. **Thanh toán đa kênh linh hoạt:**
   - Hỗ trợ thanh toán tại khách sạn khi nhận phòng (Pay at Hotel).
   - Tích hợp **Ví điện tử MoMo** (Quét mã QR MoMo & App).
   - Tích hợp cổng trực tuyến VNPay Sandbox & Chuyển khoản VietQR Ngân hàng tức thì.
3. **Mô phỏng Gửi Email xác nhận tự động:**
   - Khi hoàn tất đặt phòng hoặc tra cứu hóa đơn, khách có thể mở tab "Thư Email Tự Động Gửi Khách" để xem bản mockup Email HTML gửi từ `reservation@theliems.com` tới hòm thư cá nhân.
4. **Xuất báo cáo & Danh sách đơn ra Excel / CSV:**
   - Nút "Xuất Excel / CSV" tại trang Quản lý đặt phòng (`/admin/bookings`) và Dashboard (`/admin`) xuất file tương thích chuẩn UTF-8 có dấu tiếng Việt phục vụ kế toán.
5. **Quản lý Tài khoản & Phân quyền (`/admin/users`):**
   - Xem thống kê người dùng, tạo mới nhân viên lễ tân, thay đổi vai trò (Role) và xóa tài khoản an toàn.
6. **Hồ sơ cá nhân & Thẻ thành viên (`/profile`):**
   - Khách hàng xem điểm thưởng tích lũy (Loyalty Points), hạng thẻ (Đồng, Vàng, Bạch Kim, Kim Cương), cập nhật số điện thoại và đổi mật khẩu bảo mật.
7. **Bản đồ chỉ đường Google Maps tương tác thật:**
   - Tích hợp Google Maps thật tại vị trí: `331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM` trên trang Liên hệ và Giới thiệu.

---

## 7. Kịch bản đề xuất khi Thuyết trình Demo Đồ án

Khi báo cáo trước Thầy Cô / Hội đồng chấm thi, sinh viên có thể thực hiện theo quy trình 5 bước liền mạch sau để gây ấn tượng mạnh:

1. **Bước 1 — Trải nghiệm Khách hàng (Client Flow):**
   - Vào trang chủ `http://localhost:5173`, tìm phòng từ ngày mai đến 2 ngày sau.
   - Chọn loại phòng *Deluxe City View* $\rightarrow$ Nhấn Đặt phòng.
   - Điền thông tin khách hàng, chọn thanh toán qua **Ví MoMo** $\rightarrow$ Hệ thống tự động tính **Thuế VAT 8%**.
   - Bấm Xác nhận $\rightarrow$ Mở **Phiếu Xác Nhận Đặt Phòng (Voucher)** kèm mã QR và chuyển sang tab **Mô Phỏng Email Xác Nhận Tự Động**.
2. **Bước 2 — Tra cứu đơn đặt phòng (Lookup Flow):**
   - Vào menu "Tra cứu đặt phòng", nhập Mã đơn vừa tạo + Email $\rightarrow$ Hiển thị đầy đủ thông tin trạng thái phòng.
3. **Bước 3 — Nghiệp vụ Lễ tân tiếp đón (Receptionist Flow):**
   - Đăng nhập tài khoản `receptionist@theliems.com` qua nút bấm 1-chạm.
   - Vào tab "Bàn Lễ tân Check-in" $\rightarrow$ Thấy đơn vừa đặt $\rightarrow$ Chọn gán vào phòng trống `401` thuộc Tầng 4.
   - Chuyển sang tab "Ghi nhận Dịch vụ phát sinh" $\rightarrow$ Thêm 2 suất *Buffet sáng hải sản* vào phòng `401`.
   - Chuyển sang tab "Thủ tục Trả phòng (Check-out)" $\rightarrow$ Hệ thống tự động cộng dồn tiền phòng, tiền dịch vụ, tính 8% VAT và trừ đi số tiền đã trả trước $\rightarrow$ Bấm Hoàn tất trả phòng $\rightarrow$ Phòng `401` tự động chuyển sang trạng thái `Cần dọn dẹp (Cleaning)`.
4. **Bước 4 — Sơ đồ Tòa nhà 10 tầng & 100 phòng (`/admin/rooms-grid`):**
   - Mở sơ đồ tòa nhà $\rightarrow$ Bấm chọn Tầng 4 để xem phòng `401` đang ở trạng thái màu cam (Cần dọn dẹp).
   - Bấm nút "Sẵn sàng" trên phòng `401` $\rightarrow$ Chuyển ngay sang màu xanh lá (Sẵn sàng đón khách mới).
5. **Bước 5 — Quản trị viên & Báo cáo Doanh thu (Admin Flow):**
   - Đăng nhập tài khoản `admin@theliems.com`.
   - Xem Báo cáo tổng quan Dashboard: Doanh thu thực thu, Công suất phòng.
   - Bấm **"Xuất Báo Cáo Excel"** $\rightarrow$ Tải ngay file CSV về mở bằng Microsoft Excel trực quan.
   - Vào trang **"Tài khoản & Phân quyền"** (`/admin/users`) $\rightarrow$ Trình diễn tạo mới một nhân viên lễ tân ca tối.

---

## 8. Tài liệu học thuật tham khảo
- Đặc tả yêu cầu phần mềm: [docs/SRS.md](docs/SRS.md)
- Đặc tả Use Case & Tác nhân: [docs/USE_CASES.md](docs/USE_CASES.md)
- Kiến trúc hệ thống & Danh mục API: [docs/ARCHITECTURE_AND_API.md](docs/ARCHITECTURE_AND_API.md)

*Sinh viên thực hiện đề tài hoàn thành đúng tiến độ và tiêu chuẩn môn học Kiến trúc và Tích hợp Hệ thống (KT&THHT).*
