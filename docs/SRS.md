# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
## HỆ THỐNG QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS"
**Học phần:** Kiến trúc và Tích hợp Hệ thống (KT&THHT)  
**Khách hàng/Doanh nghiệp:** THE LIEMS Hotel  
**Website tham khảo:** Booking.com, Agoda  

---

## 1. Giới thiệu tổng quan (Introduction)
### 1.1. Mục đích
Tài liệu này xác định đầy đủ các yêu cầu chức năng (FR), yêu cầu phi chức năng (NFR), giao diện và cơ sở dữ liệu cho Hệ thống Website Quản lý dịch vụ đặt thuê phòng khách sạn "THE LIEMS". Hệ thống giải quyết các vấn đề vận hành: giảm thiểu tiếp nhận thủ công, loại bỏ xung đột trùng phòng (double booking), đồng bộ lịch phòng thực tế với lịch đặt và tự động hóa thanh toán, báo cáo doanh thu.

### 1.2. Đối tượng sử dụng hệ thống (User Roles)
1. **Khách vãng lai (Guest):** Tìm phòng theo ngày, xem chi tiết tiện nghi, giá, hình ảnh, đặt phòng nhanh không cần tài khoản, tra cứu đơn bằng mã đặt phòng.
2. **Khách hàng có tài khoản (Customer):** Đăng ký/đăng nhập, quản lý thông tin cá nhân, theo dõi lịch sử đặt phòng, quản lý hủy phòng theo chính sách.
3. **Nhân viên Lễ tân (Receptionist):** Quản lý tình trạng phòng (Sẵn sàng, Đang dọn dẹp, Bảo trì), tiếp nhận và xác nhận đơn đặt, làm thủ tục Nhận phòng (Check-in) gán số phòng cụ thể, thêm dịch vụ phát sinh trong quá trình lưu trú, làm thủ tục Trả phòng (Check-out) và xuất hóa đơn.
4. **Quản trị viên (Admin):** Quản lý danh mục loại phòng, cấu hình giá, tiện nghi, dịch vụ phụ, quản lý tài khoản người dùng/nhân viên, theo dõi báo cáo phân tích doanh thu và công suất phòng.

---

## 2. Yêu cầu Chức năng (Functional Requirements - FR)

| Mã FR | Tên chức năng | Mô tả chi tiết | Mức độ ưu tiên | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| **FR01** | Đăng ký tài khoản | Người dùng tạo tài khoản mới bằng họ tên, email, số điện thoại và mật khẩu. | Cao (Should) | Kiểm tra định dạng email, mật khẩu an toàn; từ chối nếu email/SĐT đã tồn tại; mật khẩu được mã hóa bcrypt. |
| **FR02** | Đăng nhập / Phân quyền | Xác thực tài khoản bằng JWT; phân quyền chặt chẽ theo Role (CUSTOMER, RECEPTIONIST, ADMIN). | Bắt buộc (Must) | Người dùng không đủ quyền bị chặn từ Frontend và Backend middleware (mã lỗi 403 Forbidden). |
| **FR03** | Xem danh mục phòng | Hiển thị danh sách loại phòng với ảnh, giá, sức chứa, diện tích, tiện nghi và mô tả ngắn. | Bắt buộc (Must) | Chỉ hiển thị các loại phòng đang hoạt động (`is_active = true`). |
| **FR04** | Tìm kiếm & Lọc phòng | Tìm phòng theo ngày Check-in, Check-out, số người lớn/trẻ em, khoảng giá và tiện nghi. | Bắt buộc (Must) | Kiểm tra ngày trả phải sau ngày nhận; chỉ trả về loại phòng còn phòng trống trong toàn bộ thời gian lưu trú. |
| **FR05** | Xem chi tiết loại phòng | Xem bộ sưu tập ảnh, thông số phòng, danh sách tiện nghi chi tiết, chính sách nhận/trả và chính sách hủy. | Bắt buộc (Must) | Hiển thị rõ giá phòng theo đêm, các khoản phụ thu và chính sách trước khi khách xác nhận đặt phòng. |
| **FR06** | Đặt phòng (Booking) | Khách nhập thông tin liên hệ, chọn phương thức thanh toán. Hệ thống sinh mã đặt phòng duy nhất dạng `TL-XXXXXX`. | Bắt buộc (Must) | Khóa giao dịch phòng, ngăn chặn hai khách đặt vượt quá số phòng trống thực tế trong cùng khoảng thời gian. |
| **FR07** | Thanh toán | Hỗ trợ thanh toán tại khách sạn (Pay at Hotel) hoặc Cổng trực tuyến mô phỏng (VNPay Sandbox / Ví điện tử MoMo / QR Pay). | Bắt buộc (Must) | Lưu vết số tiền, phương thức, thời gian và mã giao dịch; cập nhật trạng thái thanh toán tự động khi thanh toán online thành công. |
| **FR08** | Tra cứu & Hủy đặt phòng | Khách tra cứu bằng mã đặt phòng và Email/SĐT. Hủy miễn phí trước 48h; sau 48h tính phí 1 đêm đầu tiên. | Cao (Should) | Ghi nhận thời điểm, lý do hủy, tính phí hoàn tiền minh bạch và giải phóng lịch phòng. |
| **FR09** | Nghiệp vụ Lễ tân | Sơ đồ tình trạng phòng (Ready, Cleaning, Maintenance). Thủ tục Check-in (gán số phòng cụ thể 101, 102...), thêm dịch vụ phát sinh, Check-out thanh toán. | Bắt buộc (Must) | Ghi nhận nhân viên thực hiện, tự động chuyển trạng thái phòng sang Cleaning khi khách check-out; không thể check-in phòng chưa sẵn sàng. |
| **FR10** | Quản trị & Báo cáo | Quản lý danh mục loại phòng, phòng vật lý, dịch vụ phụ, tài khoản. Báo cáo doanh thu và công suất phòng theo thời gian. | Bắt buộc (Must) | Báo cáo lọc theo khoảng ngày; phân biệt rõ doanh thu thực thu và giá trị đặt phòng dự kiến. |

---

## 3. Yêu cầu Phi chức năng (Non-Functional Requirements - NFR)

1. **Hiệu năng (NFR01):** Thời gian phản hồi API tìm kiếm và tải trang < 500ms đối với dữ liệu chuẩn; thuật toán kiểm tra khả dụng tối ưu truy vấn SQL.
2. **Bảo mật (NFR02):** 
   - Mật khẩu người dùng được băm an toàn với thư viện `bcryptjs` (salt round = 10).
   - Truyền dữ liệu qua JSON Web Token (JWT) có thời hạn hết hạn.
   - Kiểm tra và xác thực dữ liệu đầu vào (Input validation) tại cả Client và Server để chống SQL/NoSQL Injection và XSS.
3. **Tính khả dụng (NFR03):** Giao diện responsive 100% trên cả Desktop, Tablet và Mobile.
4. **Khả năng mở rộng & Tích hợp (NFR04):** Kiến trúc Module phân tầng (Routes -> Middlewares -> Controllers -> Services -> Data Access Prisma), dễ dàng tích hợp webhook cổng thanh toán thật (VNPay, MoMo, ZaloPay) và dịch vụ email SMTP/SendGrid.

---

## 4. Quy tắc nghiệp vụ đặc thù (Business Rules)
- **Check-in / Check-out:** Giờ nhận phòng tiêu chuẩn: **14:00**. Giờ trả phòng tiêu chuẩn: **12:00**.
- **Chính sách hủy phòng:** 
  - Hủy trước ngày Check-in $\ge 48$ tiếng: Miễn phí $100\%$.
  - Hủy trong vòng $48$ tiếng: Tính phí $50\%$ giá trị đơn hoặc $1$ đêm tiền phòng.
- **Quy tắc gán phòng:** Khách đặt theo Loại phòng. Vào thời điểm khách đến nhận phòng (hoặc khi xác nhận), Lễ tân chọn số phòng vật lý còn trống thuộc loại phòng đó để gán vào đơn.
