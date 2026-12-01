# ĐẶC TẢ USE CASE VÀ TÁC NHÂN HỆ THỐNG
## HỆ THỐNG QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS"

---

## 1. Sơ đồ Use Case Tổng quan (Use Case Diagram)

```mermaid
graph TD
    subgraph Tác nhân Hệ thống
        Guest[Khách vãng lai]
        Customer[Khách hàng có tài khoản]
        Receptionist[Nhân viên Lễ tân]
        Admin[Quản trị viên]
    end

    subgraph Phân hệ Đặt phòng & Khách hàng
        UC01([Tìm kiếm & Lọc phòng])
        UC02([Xem chi tiết & Tiện nghi phòng])
        UC03([Đặt phòng trực tuyến])
        UC04([Thanh toán trực tuyến / Tại quầy])
        UC05([Tra cứu đơn đặt phòng])
        UC06([Yêu cầu hủy đặt phòng])
        UC07([Đăng ký & Đăng nhập])
        UC08([Xem lịch sử đặt phòng])
    end

    subgraph Phân hệ Vận hành & Lễ tân
        UC09([Quản lý sơ đồ tình trạng phòng])
        UC10([Xác nhận đơn đặt phòng])
        UC11([Thủ tục Check-in & Gán phòng])
        UC12([Ghi nhận dịch vụ phát sinh])
        UC13([Thủ tục Check-out & Xuất hóa đơn])
    end

    subgraph Phân hệ Quản trị & Báo cáo
        UC14([Quản lý danh mục loại phòng & giá])
        UC15([Quản lý danh sách phòng vật lý])
        UC16([Quản lý dịch vụ phụ])
        UC17([Quản lý tài khoản nhân viên])
        UC18([Báo cáo doanh thu & Công suất phòng])
    end

    Guest --> UC01
    Guest --> UC02
    Guest --> UC03
    Guest --> UC04
    Guest --> UC05
    Guest --> UC06
    Guest --> UC07

    Customer --> UC01
    Customer --> UC02
    Customer --> UC03
    Customer --> UC04
    Customer --> UC05
    Customer --> UC06
    Customer --> UC08

    Receptionist --> UC09
    Receptionist --> UC10
    Receptionist --> UC11
    Receptionist --> UC12
    Receptionist --> UC13

    Admin --> UC09
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
```

---

## 2. Đặc tả Chi tiết các Use Case Trọng tâm

### Use Case UC03: Đặt phòng trực tuyến (Booking)
- **Tác nhân:** Khách vãng lai (Guest) / Khách hàng có tài khoản (Customer).
- **Mục tiêu:** Đặt thành công một hoặc nhiều phòng trong khoảng thời gian xác định và nhận mã đặt phòng.
- **Tiền điều kiện:** Khách đã chọn được loại phòng còn trống trong khoảng ngày Check-in và Check-out.
- **Hậu điều kiện:** Đơn đặt phòng được tạo trong cơ sở dữ liệu với trạng thái `PENDING` hoặc `CONFIRMED`, mã đặt phòng duy nhất được tạo ra.
- **Luồng sự kiện chính (Main Flow):**
  1. Khách hàng bấm nút "Đặt phòng ngay" trên trang chi tiết hoặc danh sách phòng.
  2. Hệ thống chuyển sang màn hình Thanh toán/Xác nhận (Checkout).
  3. Khách hàng điền thông tin: Họ tên, Email, Số điện thoại, Ghi chú / Yêu cầu đặc biệt. (Nếu đã đăng nhập, hệ thống tự động điền sẵn).
  4. Khách hàng chọn phương thức thanh toán (Thanh toán tại quầy hoặc Cổng trực tuyến mô phỏng).
  5. Khách hàng xác nhận đồng ý với chính sách nhận/trả phòng và hủy phòng.
  6. Hệ thống thực hiện kiểm tra khóa phòng (Transaction check): đảm bảo số phòng còn trống $\ge$ số phòng khách yêu cầu.
  7. Hệ thống tạo bản ghi `Booking`, `BookingItem` và sinh mã đơn hàng `TL-XXXXXX`.
  8. Nếu chọn thanh toán tại khách sạn: chuyển sang màn hình thành công kèm Phiếu xác nhận điện tử và mã QR.
  9. Nếu chọn thanh toán trực tuyến: chuyển hướng sang cổng thanh toán mô phỏng VNPay Sandbox / QR Pay.
- **Luồng thay thế (Alternative Flows):**
  - *A1 - Phòng vừa bị người khác đặt hết:* Hệ thống thông báo loại phòng đã hết trong khoảng ngày đã chọn, đề xuất khách chọn loại phòng khác hoặc thay đổi ngày.
  - *A2 - Dữ liệu nhập thiếu/sai định dạng:* Hệ thống hiển thị cảnh báo lỗi trường tương ứng và giữ nguyên thông tin đã nhập.

---

### Use Case UC11: Thủ tục Check-in & Gán phòng (Receptionist Check-in)
- **Tác nhân:** Nhân viên Lễ tân (Receptionist).
- **Mục tiêu:** Tiếp đón khách đến nhận phòng, gán số phòng cụ thể và chuyển trạng thái đơn sang `CHECKED_IN`.
- **Tiền điều kiện:** Khách có đơn đặt phòng hợp lệ ở trạng thái `CONFIRMED` hoặc `PENDING`, ngày đến là ngày hiện tại.
- **Luồng sự kiện chính:**
  1. Lễ tân tra cứu đơn đặt phòng theo Mã đặt phòng hoặc Họ tên/SĐT của khách.
  2. Lễ tân kiểm tra thông tin đơn đặt (Loại phòng, số đêm, số khách).
  3. Lễ tân bấm nút "Nhận phòng (Check-in)".
  4. Hệ thống hiển thị danh sách các phòng vật lý đang sẵn sàng (`READY`) thuộc loại phòng khách đã đặt.
  5. Lễ tân chọn số phòng thích hợp (ví dụ: Phòng 201) và bấm "Xác nhận Nhận phòng".
  6. Hệ thống cập nhật:
     - Đơn đặt phòng chuyển trạng thái: `CHECKED_IN`.
     - Phòng 201 chuyển trạng thái sang `OCCUPIED`.
     - Lưu thông tin nhân viên tiếp nhận và thời điểm check-in.
  7. Hệ thống thông báo check-in thành công.

---

### Use Case UC12 & UC13: Ghi nhận dịch vụ phát sinh và Check-out (Check-out & Bill Settlement)
- **Tác nhân:** Nhân viên Lễ tân (Receptionist).
- **Mục tiêu:** Thêm các dịch vụ khách đã sử dụng trong kỳ nghỉ, tính toán tổng bill và hoàn tất trả phòng.
- **Luồng sự kiện chính:**
  1. Trong thời gian khách ở, lễ tân chọn đơn phòng và thêm các dịch vụ: Nước giải khát, giặt ủi, bữa ăn buffet... kèm số lượng.
  2. Khi khách đến quầy trả phòng, lễ tân mở màn hình "Trả phòng (Check-out)".
  3. Hệ thống tổng hợp tự động:
     $$\text{Tổng thanh toán} = \text{Tiền phòng} + \text{Phụ thu (nếu có)} + \text{Dịch vụ phát sinh} - \text{Tiền đã thanh toán trước}$$
  4. Lễ tân xác nhận số tiền thu còn lại và bấm "Hoàn tất Trả phòng".
  5. Hệ thống:
     - Chuyển trạng thái đơn sang `CHECKED_OUT`.
     - Chuyển trạng thái thanh toán sang `PAID`.
     - Tự động đổi trạng thái phòng vật lý sang `CLEANING` (Cần dọn dẹp).
     - Cho phép in hóa đơn điện tử hoặc xuất biên lai.
