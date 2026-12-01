# KỊCH BẢN THUYẾT TRÌNH BẢO VỆ ĐỒ ÁN MÔN HỌC (KT&THHT)
## ĐỀ TÀI: HỆ THỐNG QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS HOTEL & RESORT"
### KHOA CÔNG NGHỆ THÔNG TIN — TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH (NTTU)

---

> **Thời lượng khuyến nghị:** 10 – 12 phút thuyết trình + 5 phút demo thực nghiệm + 5 phút trả lời câu hỏi Hội đồng.  
> **Tài liệu trình chiếu:**
> - File PowerPoint (.pptx): [THE_LIEMS_Hotel_Bao_Cao_Thuyet_Trinh.pptx](file:///d:/Embe/KT&THHT/docs/THE_LIEMS_Hotel_Bao_Cao_Thuyet_Trinh.pptx)
> - File Trình chiếu Web (HTML Slide): [SLIDE_THUYET_TRINH_THE_LIEMS.html](file:///d:/Embe/KT&THHT/docs/SLIDE_THUYET_TRINH_THE_LIEMS.html)

---

## I. LỜI MỞ ĐẦU (00:00 – 01:00)

> *"Kính thưa Quý Thầy/Cô trong Hội đồng chấm đồ án môn học Kiến trúc và Tích hợp Hệ thống (KT&THHT) - Khoa Công nghệ Thông tin, Trường Đại học Nguyễn Tất Thành!*  
> *Hôm nay, nhóm chúng em xin phép được trình bày kết quả nghiên cứu và hiện thực đề tài: **'Xây dựng hệ thống website quản lý dịch vụ đặt thuê phòng khách sạn THE LIEMS Hotel & Resort'**.*  
> *Đề tài xuất phát từ bài toán chuyển đổi số thực tế tại khách sạn THE LIEMS tại địa chỉ 331 Quốc lộ 1A, TP.HCM, kết hợp học hỏi và đối sánh các giải pháp trải nghiệm người dùng từ các nền tảng OTA hàng đầu như Trip.com, Traveloka và Booking.com."*

---

## II. CHI TIẾT LỜI THOẠI THEO TỪNG SLIDE (01:00 – 10:00)

### SLIDE 1 & 2: Tổng quan & Khảo sát hiện trạng (Chương 1)
- **Lời thoại:**
  - *"Thưa Thầy/Cô, qua khảo sát thực tế tại THE LIEMS Hotel & Resort, khách sạn có quy mô 10 tầng với đúng 100 phòng nghỉ cao cấp và 5 dịch vụ phụ trợ.*
  - *Tuy nhiên, hiện trạng vận hành truyền thống bộc lộ 4 điểm nghẽn nghiêm trọng: Thứ nhất là nguy cơ trùng phòng (Overbooking) khi các ca trực ghi chép rời rạc; Thứ hai là sự tắc nghẽn thông tin giữa Buồng phòng và Lễ tân; Thứ ba là thất thoát doanh thu dịch vụ phụ và sai sót khi tính tay thuế VAT 8%; Cuối cùng là sự phụ thuộc vào các sàn OTA với mức phí hoa hồng rất cao từ 15% đến 25%."*

### SLIDE 3: Học hỏi kinh nghiệm từ các OTA lớn (Trip.com, Traveloka, Booking.com)
- **Lời thoại:**
  - *"Để khắc phục các nhược điểm trên, nhóm đã nghiên cứu mô hình của các nền tảng OTA lớn:*
  - *Từ **Trip.com**, nhóm học hỏi cơ chế minh bạch giá và bóc tách thuế VAT 8% rõ ràng ngay trước khi thanh toán, cùng hệ thống thẻ hội viên tích điểm.*
  - *Từ **Traveloka**, nhóm học hỏi quy trình đặt phòng 3 bước siêu tốc, tích hợp thanh toán không tiền mặt bản địa (Ví MoMo, VietQR) và cơ chế tự động gửi E-Voucher kèm email xác nhận.*
  - *Từ **Booking.com**, nhóm học hỏi mô hình ma trận buồng phòng phân cụm theo tầng và giải thuật khóa phòng thời gian thực, triệt tiêu 100% rủi ro Overbooking."*

### SLIDE 4 & 5: Phân tích yêu cầu & Kiến trúc 3-Tier (Chương 2 & 3)
- **Lời thoại:**
  - *"Về mặt phân tích và thiết kế, hệ thống phục vụ 4 nhóm tác nhân: Khách vãng lai, Khách thành viên, Nhân viên lễ tân và Quản trị viên.*
  - *Hệ thống được tổ chức theo mô hình kiến trúc phân tầng 3 lớp (3-Tier Layered Architecture):*
    - *Tầng Presentation xây dựng bằng **React 18 và Vite**, tối ưu giao diện với Tailwind CSS.*
    - *Tầng Application xây dựng trên nền **Node.js và Express.js**, cung cấp hơn 25 RESTful APIs chuẩn mực và bảo mật bằng JWT Stateless.*
    - *Tầng Data sử dụng cơ sở dữ liệu quan hệ được quản lý qua **Prisma ORM** với 10 bảng thực thể chuẩn hóa 3NF."*

### SLIDE 6 & 7: Thiết kế CSDL & Tích hợp Cổng thanh toán
- **Lời thoại:**
  - *"Trong thiết kế cơ sở dữ liệu, bảng `Booking` đóng vai trò trung tâm liên kết với `Room`, `RoomType`, `ServiceOrder` và `Payment`. Trường `vatAmount` được lưu trữ cố định để đảm bảo tính toàn vẹn khi đối soát kế toán.*
  - *Về tích hợp hệ thống, chúng em đã tích hợp thành công Ví điện tử MoMo Sandbox, Cổng thanh toán thẻ VNPay, chuyển khoản VietQR và dịch vụ mô phỏng gửi email tự động từ `reservation@theliems.com`."*

### SLIDE 8 & 9: Hiện thực 10 Tầng 100 Phòng & Sơ đồ Tab 3 Tầng (Chương 4)
- **Lời thoại:**
  - *"Thưa Thầy/Cô, một trong những điểm đột phá của đề tài là việc trực quan hóa **100 phòng phân bổ trên 10 tầng**.*
  - *Nếu hiển thị cùng lúc 100 phòng, màn hình sẽ rất rối. Nhóm đã sáng tạo giải pháp **chia Tab theo cụm 3 tầng** (Tầng 1-3, Tầng 4-6, Tầng 7-9, Tầng 10 và Toàn bộ).*
  - *Mỗi tầng có lưới 2 hàng x 5 cột với 3 màu sắc nhận diện: Xanh lá (Sẵn sàng), Cam (Cần dọn dẹp), Đỏ (Bảo trì). Lễ tân có thể đổi trạng thái phòng chỉ bằng 1 cú nhấp chuột."*

### SLIDE 10, 11 & 12: Thuế VAT 8%, Bàn Lễ tân & Quản trị
- **Lời thoại:**
  - *"Hệ thống tự động hóa công thức tính thuế VAT 8% đồng bộ từ màn hình đặt phòng, phiếu Voucher đến hóa đơn trả phòng.*
  - *Quy trình lễ tân diễn ra khép kín: Check-in chỉ cho phép gán phòng Ready; gọi thêm buffet/xe trực tiếp vào hóa đơn; khi Check-out, phòng tự động chuyển sang màu cam để buồng phòng dọn dẹp.*
  - *Hệ thống còn tích hợp xuất báo cáo tài chính ra file Excel/CSV chuẩn UTF-8 có dấu tiếng Việt và quản trị phân quyền người dùng chặt chẽ."*

---

## III. KỊCH BẢN DEMO THỰC NGHIỆM TRƯỚC HỘI ĐỒNG (5 PHÚT)

1. **Bước 1 (Khách đặt phòng):**
   - Vào trang chủ `http://localhost:5173`, tìm phòng Deluxe.
   - Bấm Đặt phòng, chọn thanh toán Ví MoMo.
   - Chỉ cho Hội đồng thấy dòng **Thuế VAT 8% (92.000 đ)** được bóc tách minh bạch.
   - Thanh toán thành công $\rightarrow$ Hiện phiếu **Voucher có mã QR** và chuyển qua tab **Thư Email gửi tự động**.
2. **Bước 2 (Tra cứu đơn):**
   - Mở trang "Tra cứu đặt phòng", nhập mã đơn vừa đặt (VD: `TL-829104`).
   - Chứng minh hệ thống đã lưu trữ và đồng bộ trạng thái `PAID`.
3. **Bước 3 (Nghiệp vụ Lễ tân):**
   - Bấm Đăng nhập nhanh tài khoản Lễ tân (`receptionist@theliems.com`).
   - Vào Bàn lễ tân, mở đơn vừa đặt $\rightarrow$ Bấm **Check-in**, gán phòng `401`.
   - Bấm **Thêm dịch vụ**: Thêm 2 suất buffet sáng hải sản.
   - Bấm **Check-out**: Nhập trả phòng muộn (100.000 đ) $\rightarrow$ Xem hóa đơn quyết toán có VAT 8%.
4. **Bước 4 (Sơ đồ buồng phòng):**
   - Vào trang **Sơ đồ buồng phòng**, chọn tab **Khu Tầng 4 – 6**.
   - Phòng `401` đang hiển thị màu cam (Cần dọn dẹp).
   - Bấm nút **"Sẵn sàng"** $\rightarrow$ Phòng `401` chuyển ngay sang màu xanh lá.
5. **Bước 5 (Admin & Báo cáo Excel):**
   - Đăng nhập Admin (`admin@theliems.com`), xem biểu đồ doanh thu.
   - Bấm nút **"Xuất Báo Cáo Excel"** $\rightarrow$ Mở file CSV tải về, chứng minh hiển thị tiếng Việt UTF-8 chuẩn xác trên Microsoft Excel.

---

## IV. CÂU HỎI VẤN ĐÁP THƯỜNG GẶP TỪ HỘI ĐỒNG & CÁCH TRẢ LỜI ĐIỂM 10

### Câu 1: Làm thế nào hệ thống giải quyết triệt để lỗi Overbooking (đặt trùng phòng)?
> **Trả lời:**
> *"Dạ thưa Thầy/Cô, hệ thống áp dụng cơ chế khóa giữ chỗ phòng thời gian thực (Room Inventory Locking). Khi khách hàng tiến hành thanh toán, hệ thống thực hiện truy vấn kiểm tra số lượng phòng còn trống trong khoảng ngày Check-in/Check-out qua Prisma Transaction. Nếu số phòng khả dụng lớn hơn 0, hệ thống mới khởi tạo đơn và tạm giữ phòng. Đồng thời, khách hàng chỉ đặt theo Hạng phòng, lễ tân mới là người gán phòng vật lý cụ thể đang ở trạng thái 'Ready' khi khách đến, do đó loại bỏ hoàn toàn khả năng hai khách bị trùng phòng vật lý."*

### Câu 2: Thuế VAT 8% được hạch toán ở Frontend hay Backend, có bảo đảm an toàn dữ liệu không?
> **Trả lời:**
> *"Dạ thưa Thầy/Cô, Frontend chỉ tính toán tạm thời để hiển thị cho khách hàng xem trước. Khi gửi request đặt phòng hoặc check-out, Backend hoàn toàn độc lập tính lại `vatAmount = Math.round(subTotal * 0.08)` trên server và lưu trực tiếp vào trường `vatAmount` trong cơ sở dữ liệu. Nhờ vậy, người dùng không thể gian lận số tiền thuế bằng cách sửa đổi dữ liệu ở trình duyệt."*

### Câu 3: Tại sao nhóm lại chia sơ đồ buồng phòng thành các tab 3 tầng thay vì để cuộn một trang duy nhất?
> **Trả lời:**
> *"Dạ thưa Thầy/Cô, với quy mô 100 phòng phân bổ trên 10 tầng, việc hiển thị cùng lúc 100 thẻ phòng sẽ khiến màn hình bị quá dài, gây quá tải nhận thức thị giác và lễ tân rất dễ bấm nhầm giữa các tầng. Việc chia tab theo từng cụm 3 tầng (1-3, 4-6, 7-9, 10) vừa khớp với sự phân bổ các hạng phòng, vừa giúp nhân viên tập trung giám sát khu vực mình phụ trách. Đồng thời hệ thống vẫn giữ tab 'Toàn bộ tòa nhà' khi người quản lý muốn xem bức tranh tổng thể."*

### Câu 4: Vì sao file CSV xuất ra không bị lỗi font tiếng Việt khi mở trên Microsoft Excel?
> **Trả lời:**
> *"Dạ thưa Thầy/Cô, Microsoft Excel trên hệ điều hành Windows mặc định sử dụng bảng mã ANSI khi mở file CSV. Nhóm đã khắc phục triệt để bằng kỹ thuật chèn ký tự Byte Order Mark `\uFEFF` vào ngay đầu chuỗi dữ liệu CSV trước khi tạo Blob tải xuống. Nhờ BOM này, Excel sẽ tự động nhận diện và giải mã theo chuẩn UTF-8, hiển thị toàn bộ dấu tiếng Việt một cách hoàn hảo."*

---

*Chúc các bạn sinh viên Khoa CNTT - Trường ĐH Nguyễn Tất Thành hoàn thành xuất sắc buổi bảo vệ đồ án!*
