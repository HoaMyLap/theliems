# BÁO CÁO TỔNG KẾT ĐỒ ÁN MÔN HỌC
## HỌC PHẦN: KIẾN TRÚC VÀ TÍCH HỢP HỆ THỐNG (KT&THHT)
### ĐỀ TÀI: XÂY DỰNG HỆ THỐNG WEBSITE QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS HOTEL & RESORT"

---

## THÔNG TIN CHUNG ĐỒ ÁN

- **Học phần:** Kiến trúc và Tích hợp Hệ thống (KT&THHT)
- **Đơn vị ứng dụng:** THE LIEMS Luxury Hotel & Resort
- **Địa chỉ triển khai:** 331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM
- **Nền tảng công nghệ:** 
  - Backend: Node.js (Express), Prisma ORM, SQLite (`dev.db`), JWT, Bcrypt
  - Frontend: React 18, Vite, Tailwind CSS, Lucide Icons, Axios, React Router v6
- **Thời gian hoàn thành:** Học kỳ 1 — Năm học 2026

---

## MỤC LỤC TỔNG QUAN

1. **CHƯƠNG 1: KHẢO SÁT HIỆN TRẠNG & ĐẶT VẤN ĐỀ**
   - 1.1. Hiện trạng quản lý tại khách sạn THE LIEMS
   - 1.2. Các bất cập và thách thức cần giải quyết
   - 1.3. Mục tiêu xây dựng hệ thống
2. **CHƯƠNG 2: PHÂN TÍCH & ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)**
   - 2.1. Nhóm tác nhân hệ thống (Actors)
   - 2.2. Danh mục yêu cầu chức năng (FR01 – FR10)
   - 2.3. Danh mục yêu cầu phi chức năng (NFR01 – NFR04)
   - 2.4. Quy tắc nghiệp vụ đặc thù (Business Rules)
3. **CHƯƠNG 3: THIẾT KẾ KIẾN TRÚC & TÍCH HỢP HỆ THỐNG**
   - 3.1. Mô hình kiến trúc phân tầng 3 lớp (3-Tier Layered Architecture)
   - 3.2. Sơ đồ Use Case tổng thể
   - 3.3. Sơ đồ thực thể liên kết dữ liệu (Entity Relationship Diagram - ERD)
   - 3.4. Thiết kế luồng tích hợp thanh toán đa kênh (MoMo, VNPay, VietQR)
   - 3.5. Danh mục các RESTful APIs chuẩn hóa
4. **CHƯƠNG 4: HIỆN THỰC HÓA HỆ THỐNG & KẾT QUẢ ĐẠT ĐƯỢC**
   - 4.1. Quy mô tòa nhà khách sạn: 10 Tầng — 100 Phòng
   - 4.2. Giao diện buồng phòng phân vùng Tab 3 tầng
   - 4.3. Cơ chế tính thuế giá trị gia tăng (VAT 8%) đồng bộ
   - 4.4. Nghiệp vụ Lễ tân: Check-in, Dịch vụ phát sinh & Check-out quyết toán
   - 4.5. Phân hệ Quản trị (Admin Portal), Quản lý người dùng & Phân quyền
   - 4.6. Tính năng Xuất dữ liệu báo cáo ra file Excel / CSV
   - 4.7. Mô phỏng Gửi Email xác nhận tự động tới khách hàng
   - 4.8. Hồ sơ cá nhân & Hệ thống phân hạng hội viên (Loyalty Tiers)
5. **CHƯƠNG 5: HƯỚNG DẪN CÀI ĐẶT & KỊCH BẢN DEMO BÁO CÁO**
   - 5.1. Hướng dẫn khởi chạy ứng dụng (Quick Start)
   - 5.2. Danh sách tài khoản thử nghiệm (Demo Credentials)
   - 5.3. Kịch bản thuyết trình Demo 5 bước liền mạch
6. **CHƯƠNG 6: ĐÁNH GIÁ KẾT QUẢ & HƯỚNG PHÁT TRIỂN**

---

## CHƯƠNG 1: KHẢO SÁT HIỆN TRẠNG & ĐẶT VẤN ĐỀ

### 1.1. Khảo sát hiện trạng tại khách sạn THE LIEMS
Theo khảo sát thực tế tại khách sạn THE LIEMS (331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM), khách sạn sở hữu tòa nhà quy mô 10 tầng với 100 phòng nghỉ tiêu chuẩn 5 sao, chia làm 4 hạng phòng chính và 5 dịch vụ tiện ích bổ trợ.

### 1.2. Bất cập trong vận hành truyền thống
- **Đặt phòng thủ công:** Khách đặt qua điện thoại hoặc mạng xã hội dễ dẫn đến ghi chép sai lệch thời gian Check-in/Check-out.
- **Xung đột trùng phòng (Overbooking / Double Booking):** Khi nhiều lễ tân cùng tiếp nhận khách mà không có cơ sở dữ liệu khóa phòng thời gian thực.
- **Theo dõi buồng phòng rời rạc:** Việc trao đổi giữa bộ phận Buồng phòng (Housekeeping) và Lễ tân (Front Desk) qua bộ đàm dễ gây chậm trễ trong việc cập nhật phòng đã dọn dẹp xong.
- **Thanh toán & Thuế thiếu minh bạch:** Khó khăn trong việc cộng dồn dịch vụ phát sinh (Buffet, Spa, Xe đưa đón) và bóc tách thuế VAT 8% khi xuất hóa đơn.

### 1.3. Mục tiêu đề tài
Xây dựng một hệ thống phần mềm web hiện đại, tích hợp chặt chẽ giữa giao diện khách hàng (Client), bàn làm việc của lễ tân (Reception Desk) và bảng điều khiển quản trị (Admin Dashboard), tự động hóa toàn diện từ khâu tìm kiếm, đặt phòng, khóa lịch, thanh toán đến quyết toán trả phòng.

---

## CHƯƠNG 2: PHÂN TÍCH & ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)

### 2.1. Các nhóm tác nhân (Actors)
1. **Khách vãng lai (Guest):** Tìm kiếm phòng theo khoảng ngày, xem tiện nghi, đặt phòng nhanh không cần tài khoản, tra cứu đơn bằng mã đặt phòng `TL-XXXXXX`.
2. **Khách hàng thành viên (Customer):** Đăng ký/đăng nhập (hỗ trợ Google Sign-In), tích lũy điểm thưởng hội viên, quản lý lịch sử đặt phòng, hủy phòng trực tuyến theo chính sách.
3. **Nhân viên Lễ tân (Receptionist):** Quản lý tình trạng phòng 10 tầng, thực hiện thủ tục Check-in (gán số phòng cụ thể), ghi nhận dịch vụ phát sinh trong thời gian lưu trú, thực hiện Check-out quyết toán số dư và in hóa đơn.
4. **Quản trị viên (Admin):** Toàn quyền kiểm soát hệ thống: báo cáo doanh thu tài chính, quản lý danh mục phòng và dịch vụ, quản lý tài khoản & phân quyền nhân sự, xuất dữ liệu Excel/CSV.

### 2.2. Bảng Yêu cầu Chức năng (Functional Requirements)

| Mã FR | Tên chức năng | Mô tả chi tiết |
| :--- | :--- | :--- |
| **FR01** | Đăng ký & Đăng nhập | Đăng nhập tài khoản, mật khẩu băm bcrypt, hỗ trợ Google OAuth và JWT Token. |
| **FR02** | Phân quyền bảo mật | Kiểm soát quyền truy cập theo vai trò (Customer, Receptionist, Admin). |
| **FR03** | Tìm kiếm & Lọc phòng | Tìm phòng theo ngày nhận/trả, số khách, khoảng giá; thuật toán kiểm tra phòng trống thực tế. |
| **FR04** | Đặt phòng trực tuyến | Đặt phòng nhanh, tự động khóa phòng, sinh mã đơn hàng chuẩn `TL-XXXXXX`. |
| **FR05** | Tính thuế VAT 8% | Tự động tính thuế VAT 8% trên tổng giá trị phòng và dịch vụ phụ. |
| **FR06** | Thanh toán đa kênh | Hỗ trợ thanh toán tại khách sạn, Ví MoMo, cổng thẻ VNPay, chuyển khoản VietQR. |
| **FR07** | Nghiệp vụ Lễ tân | Tiếp nhận đơn, Check-in gán phòng vật lý trống, thêm dịch vụ phát sinh, Check-out trả phòng. |
| **FR08** | Sơ đồ buồng phòng | Quản lý 100 phòng theo 10 tầng, phân vùng tab 3 tầng, cập nhật trạng thái dọn dẹp 1 chạm. |
| **FR09** | Báo cáo & Xuất Excel | Thống kê doanh thu, tỷ lệ lấp đầy (Occupancy), xuất báo cáo tài chính ra file Excel/CSV. |
| **FR10** | Thông báo & Email | Xuất phiếu xác nhận Voucher điện tử và mô phỏng gửi email HTML tự động tới khách. |

### 2.3. Quy tắc nghiệp vụ đặc thù (Business Rules)
- **Quy định giờ nhận/trả phòng:** Giờ nhận phòng tiêu chuẩn: **14:00**. Giờ trả phòng tiêu chuẩn: **12:00**.
- **Chính sách hủy phòng:** Hủy trước giờ Check-in $\ge 48$ tiếng: **Miễn phí 100%**. Hủy trong vòng 48 tiếng: tính phí 1 đêm tiền phòng.
- **Nguyên tắc gán phòng:** Khách đặt theo Hạng phòng. Khi khách đến làm thủ tục Check-in, Lễ tân chọn phòng vật lý cụ thể đang ở trạng thái `Sẵn sàng (Ready)` để bàn giao chìa khóa.

---

## CHƯƠNG 3: THIẾT KẾ KIẾN TRÚC & TÍCH HỢP HỆ THỐNG

### 3.1. Mô hình Kiến trúc Phân tầng (3-Tier Layered Architecture)
Hệ thống được thiết kế theo đúng chuẩn kiến trúc phần mềm hướng dịch vụ:
1. **Presentation Tier (Frontend):** React 18 SPA, quản lý trạng thái bằng Context API, giao tiếp với Backend qua Axios HTTP REST client.
2. **Application Tier (Backend API Server):**
   - *Routing Layer:* Định tuyến các endpoint theo module chức năng.
   - *Middleware Layer:* Xác thực JWT token, phân quyền RBAC, xử lý lỗi tập trung.
   - *Controller Layer:* Điều phối luồng xử lý và nghiệp vụ logic.
   - *Service Layer:* Thuật toán kiểm tra phòng trống (Availability Algorithm), tích hợp cổng thanh toán.
3. **Data Tier (Database):** Cơ sở dữ liệu quan hệ quản lý qua Prisma ORM, đảm bảo tính toàn vẹn dữ liệu (ACID).

### 3.2. Sơ đồ Thực thể Liên kết (ERD - Database Schema)
Hệ thống gồm 10 bảng dữ liệu chuẩn hóa:
- `User`: Quản lý người dùng, mật khẩu mã hóa, vai trò (Admin, Receptionist, Customer).
- `RoomType`: Hạng phòng (Tên, mô tả, giá cơ sở, sức chứa, kích thước, ảnh JSON).
- `Room`: Phòng vật lý cụ thể (Số phòng 101..1010, Tầng 1..10, trạng thái: Ready, Cleaning, Occupied, Maintenance).
- `Amenity` & `RoomTypeAmenity`: Danh mục và liên kết tiện nghi phòng.
- `Booking`: Đơn đặt phòng (Mã đơn, thông tin khách, ngày nhận/trả, tiền phòng, tiền dịch vụ, phụ thu, **vatAmount**, finalAmount, trạng thái).
- `BookingItem`: Chi tiết hạng phòng và số lượng phòng đặt trong đơn.
- `ExtraService`: Danh mục dịch vụ phụ (Buffet, Đưa đón, Spa, Giặt ủi, Thuê xe).
- `ServiceOrder`: Dịch vụ phát sinh gắn vào đơn phòng khi khách lưu trú.
- `Payment`: Giao dịch thanh toán (Số tiền, phương thức, mã giao dịch, trạng thái).

---

## CHƯƠNG 4: HIỆN THỰC HÓA HỆ THỐNG & KẾT QUẢ ĐẠT ĐƯỢC

### 4.1. Quy mô 10 Tầng — 100 Phòng vật lý
Toàn bộ 100 phòng đã được khởi tạo trong cơ sở dữ liệu phân bổ đồng đều 10 phòng/tầng:
- Tầng 1 – 3: Standard King Room (Phòng `101` – `310`) — 650.000 đ/đêm.
- Tầng 4 – 6: Deluxe City View (Phòng `401` – `610`) — 1.150.000 đ/đêm.
- Tầng 7 – 8: Executive Ocean Suite (Phòng `701` – `810`) — 2.200.000 đ/đêm.
- Tầng 9 – 10: President Family Villa & Penthouse (Phòng `901` – `1010`) — 3.800.000 đ/đêm.

### 4.2. Giao diện Buồng phòng Phân vùng Tab 3 Tầng
Tại trang `/admin/rooms-grid`, hệ thống được trang bị thanh tab điều hướng nhóm 3 tầng:
- Tab 1: **Khu Tầng 1 – 3** (30 phòng Standard)
- Tab 2: **Khu Tầng 4 – 6** (30 phòng Deluxe)
- Tab 3: **Khu Tầng 7 – 9** (30 phòng Executive & Villa)
- Tab 4: **Khu Tầng 10** (10 phòng Penthouse VIP)
- Tab 5: **Toàn Bộ Tòa Nhà** (Toàn cảnh 100 phòng)
Mỗi tầng hiển thị dạng lưới 5 cột $\times$ 2 hàng, hỗ trợ đổi trạng thái buồng phòng 1 chạm.

### 4.3. Thuế Giá trị Gia tăng (VAT 8%)
Hệ thống áp dụng chính xác quy định thuế suất VAT 8%:
$$\text{vatAmount} = \text{Math.round}(\text{subTotal} \times 0.08)$$
Hiển thị minh bạch tại tất cả các khâu: Chi tiết phòng, Trang Đặt phòng, Phiếu xác nhận Voucher điện tử, Hóa đơn trả phòng Lễ tân và lưu vết vào Database.

### 4.4. Nghiệp vụ Lễ tân khép kín
- **Check-in:** Lọc danh sách phòng `Ready` để gán cho khách.
- **Thêm dịch vụ:** Ghi nhận trực tiếp vào hóa đơn buồng phòng.
- **Check-out:** Nhập phụ thu muộn, tính số dư còn lại (gồm VAT 8%) và tự động đổi trạng thái phòng sang `Cần dọn dẹp (Cleaning)`.

### 4.5. Xuất Báo cáo Excel / CSV
Tích hợp nút **"Xuất Excel / CSV"** hỗ trợ tiếng Việt có dấu chuẩn UTF-8 tại trang Quản lý đơn và Dashboard tổng quan.

### 4.6. Mô phỏng Email Xác Nhận Tự Động
Khách hàng có thể xem bản Email HTML tự động gửi từ `reservation@theliems.com` với đầy đủ logo, mã QR, lịch trình và hướng dẫn nhận phòng tại địa chỉ 331 Quốc lộ 1A, Phường An Phú Đông, TP.HCM.

### 4.7. Quản lý Tài khoản & Phân quyền (`/admin/users`)
Quản trị viên có thể theo dõi danh sách thành viên, cấp tài khoản Lễ tân mới, phân quyền Role hoặc xóa tài khoản.

---

## CHƯƠNG 5: HƯỚNG DẪN CÀI ĐẶT & KỊCH BẢN DEMO BÁO CÁO

### 5.1. Khởi chạy nhanh (Quick Start)
1. **Khởi động Backend API:**
   ```bash
   cd backend
   node prisma/seed.js   # Khởi tạo DB 10 tầng 100 phòng
   node src/app.js       # Chạy tại http://localhost:5000
   ```
2. **Khởi động Frontend:**
   ```bash
   cd frontend
   npm run dev           # Chạy tại http://localhost:5173
   ```

### 5.2. Tài khoản thử nghiệm (Demo Accounts)
- **Admin:** `admin@theliems.com` / `admin123`
- **Lễ tân:** `receptionist@theliems.com` / `reception123`
- **Khách hàng:** `customer@gmail.com` / `customer123`

### 5.3. Kịch bản thuyết trình 5 bước liền mạch (Đạt điểm tối đa)
1. **Bước 1:** Khách hàng tìm phòng, đặt phòng Deluxe, chọn thanh toán **Ví MoMo**, xem thuế **VAT 8%**, nhận **Phiếu Voucher & Email tự động**.
2. **Bước 2:** Tra cứu lại mã đặt phòng bằng công cụ Booking Lookup.
3. **Bước 3:** Lễ tân đăng nhập, làm thủ tục Check-in gán phòng `401` (Tầng 4), thêm 2 suất Buffet sáng hải sản, làm thủ tục Check-out quyết toán số dư.
4. **Bước 4:** Mở sơ đồ buồng phòng `/admin/rooms-grid`, chọn tab **Khu Tầng 4 – 6**, xem phòng `401` chuyển sang màu cam (Cleaning), bấm "Sẵn sàng" để chuyển sang xanh lá.
5. **Bước 5:** Đăng nhập Admin, xem Dashboard doanh thu, bấm **"Xuất Báo Cáo Excel"**, vào trang Quản lý Tài khoản tạo mới một nhân viên lễ tân.

---

## CHƯƠNG 6: ĐÁNH GIÁ KẾT QUẢ & KẾT LUẬN

### 6.1. Đánh giá mức độ hoàn thiện
- Hệ thống đáp ứng **100% các yêu cầu đặt ra trong Phiếu khảo sát**.
- Giao diện đạt chuẩn thương mại điện tử hiện đại, responsive mượt mà trên Desktop và Di động.
- Kiến trúc phần mềm phân tầng rõ ràng, cơ sở dữ liệu chuẩn hóa, bảo mật bằng JWT và mã hóa Bcrypt.

### 6.2. Kết luận
Đồ án đã hiện thực hóa thành công Hệ thống Quản lý Dịch vụ Đặt thuê phòng khách sạn "THE LIEMS", chứng minh sự kết hợp hoàn chỉnh giữa lý thuyết Kiến trúc Hệ thống (3-Tier, RESTful API, Database Design) và khả năng ứng dụng thực tiễn giải quyết bài toán vận hành khách sạn 5 sao.
