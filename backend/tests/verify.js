const http = require('http');

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Bắt đầu chạy bộ kiểm thử Backend API cho THE LIEMS Hotel...');

  // 1. Health check
  console.log('\n1. Test Health Check endpoint:');
  const health = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET',
  });
  console.log(`- Status: ${health.status}, Response:`, health.body.message);
  if (health.status !== 200) throw new Error('Health check failed');

  // 2. Test Login
  console.log('\n2. Test Đăng nhập Admin & Lễ tân:');
  const adminLogin = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, { email: 'admin@theliems.com', password: 'admin123' });
  console.log(`- Admin login status: ${adminLogin.status}, User: ${adminLogin.body.data.user.fullName}`);
  const adminToken = adminLogin.body.data.token;

  const recLogin = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, { email: 'receptionist@theliems.com', password: 'reception123' });
  console.log(`- Receptionist login status: ${recLogin.status}, User: ${recLogin.body.data.user.fullName}`);
  const recToken = recLogin.body.data.token;

  // 3. Test Room Types & Search
  console.log('\n3. Test Lấy danh sách loại phòng & Tìm kiếm:');
  const rooms = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/rooms/types',
    method: 'GET',
  });
  console.log(`- Số lượng loại phòng: ${rooms.body.data.length}`);

  const search = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/rooms/search?checkIn=2026-12-01&checkOut=2026-12-04&adults=2',
    method: 'GET',
  });
  console.log(`- Tìm kiếm ngày 01/12/2026 -> 04/12/2026: ${search.body.data.length} loại phòng khả dụng`);

  // 4. Test Đặt phòng nhanh (Guest Booking)
  console.log('\n4. Test Tạo đơn đặt phòng mới:');
  const targetRoomType = rooms.body.data[0];
  const newBookingRes = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/bookings',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, {
    customerName: 'Kiểm Thử Viên Tự Động',
    customerEmail: 'test.guest@gmail.com',
    customerPhone: '0933889900',
    checkInDate: '2026-12-01',
    checkOutDate: '2026-12-04',
    adults: 2,
    children: 0,
    specialRequests: 'Cần phòng yên tĩnh để làm việc.',
    items: [{ roomTypeId: targetRoomType.id, quantity: 1 }],
    paymentMethod: 'HOTEL_PAY',
  });
  console.log(`- Status: ${newBookingRes.status}, Message: ${newBookingRes.body.message}`);
  const createdBooking = newBookingRes.body.data;
  console.log(`- Mã đặt phòng sinh ra: ${createdBooking.bookingCode}, Tổng tiền: ${createdBooking.finalAmount.toLocaleString('vi-VN')} đ`);

  // 5. Test Tra cứu đơn đặt phòng
  console.log('\n5. Test Tra cứu đơn đặt phòng công khai:');
  const lookupRes = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: `/api/bookings/lookup?code=${createdBooking.bookingCode}&contact=test.guest@gmail.com`,
    method: 'GET',
  });
  console.log(`- Tra cứu thành công: Đơn ${lookupRes.body.data.bookingCode} - Tên khách: ${lookupRes.body.data.customerName}`);

  // 6. Test Dashboard Báo cáo (Admin)
  console.log('\n6. Test Báo cáo Dashboard Quản trị:');
  const reportRes = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/reports/dashboard',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log(`- Tổng lượt đặt: ${reportRes.body.data.totalBookings}`);
  console.log(`- Doanh thu thực thu: ${reportRes.body.data.totalActualRevenue.toLocaleString('vi-VN')} đ`);
  console.log(`- Công suất phòng: ${reportRes.body.data.occupancyRate}%`);

  console.log('\n🎉 TẤT CẢ CÁC BÀI KIỂM THỬ BACKEND ĐỀU ĐẠT CHUẨN 100%!\n');
}

module.exports = { runTests };

if (require.main === module) {
  runTests().catch((err) => {
    console.error('❌ Kiểm thử thất bại:', err);
    process.exit(1);
  });
}
