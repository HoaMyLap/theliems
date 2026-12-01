const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Đang xóa dữ liệu cũ ---');
  await prisma.payment.deleteMany();
  await prisma.serviceOrder.deleteMany();
  await prisma.extraService.deleteMany();
  await prisma.bookingItem.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.roomTypeAmenity.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.room.deleteMany();
  await prisma.roomType.deleteMany();
  await prisma.user.deleteMany();

  console.log('--- Tạo tài khoản mẫu ---');
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('admin123', salt);
  const recPasswordHash = await bcrypt.hash('reception123', salt);
  const cusPasswordHash = await bcrypt.hash('customer123', salt);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@theliems.com',
      phone: '0901234567',
      password: passwordHash,
      fullName: 'Quản trị viên THE LIEMS',
      role: 'ADMIN',
    },
  });

  const receptionist = await prisma.user.create({
    data: {
      email: 'receptionist@theliems.com',
      phone: '0908765432',
      password: recPasswordHash,
      fullName: 'Lễ tân Ca sáng (Mai Anh)',
      role: 'RECEPTIONIST',
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: 'customer@gmail.com',
      phone: '0912345678',
      password: cusPasswordHash,
      fullName: 'Nguyễn Văn An',
      role: 'CUSTOMER',
    },
  });

  console.log('--- Tạo tiện nghi phòng ---');
  const amenitiesData = [
    { name: 'Wifi tốc độ cao miễn phí', icon: 'Wifi', category: 'General' },
    { name: 'Điều hòa nhiệt độ 2 chiều', icon: 'AirVent', category: 'General' },
    { name: 'Smart TV 55 inch 4K (Netflix/Youtube)', icon: 'Tv', category: 'Entertainment' },
    { name: 'Bồn tắm nằm cao cấp view kính', icon: 'Bath', category: 'Bathroom' },
    { name: 'Minibar & Tủ lạnh mini', icon: 'Coffee', category: 'General' },
    { name: 'Ban công riêng ngắm biển/thành phố', icon: 'Sun', category: 'View' },
    { name: 'Két sắt điện tử an toàn', icon: 'Lock', category: 'General' },
    { name: 'Bàn làm việc doanh nhân', icon: 'Briefcase', category: 'General' },
    { name: 'Máy sấy tóc & Đồ vệ sinh cao cấp', icon: 'Sparkles', category: 'Bathroom' },
    { name: 'Hồ bơi vô cực riêng biệt', icon: 'Waves', category: 'General' },
  ];

  const createdAmenities = {};
  for (const a of amenitiesData) {
    createdAmenities[a.name] = await prisma.amenity.create({ data: a });
  }

  console.log('--- Tạo loại phòng ---');
  const roomTypesData = [
    {
      name: 'Standard King Room',
      slug: 'standard-king-room',
      description: 'Phòng tiêu chuẩn ấm cúng, nội thất gỗ sồi cao cấp, phù hợp cho cặp đôi hoặc chuyến công tác ngắn ngày với đầy đủ tiện nghi tiêu chuẩn 4 sao.',
      basePrice: 650000,
      capacityAdults: 2,
      capacityChildren: 1,
      bedType: '1 Giường King cỡ lớn (1.8m x 2.0m)',
      roomSize: 28,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      ]),
      amenityNames: [
        'Wifi tốc độ cao miễn phí',
        'Điều hòa nhiệt độ 2 chiều',
        'Smart TV 55 inch 4K (Netflix/Youtube)',
        'Minibar & Tủ lạnh mini',
        'Máy sấy tóc & Đồ vệ sinh cao cấp',
      ],
    },
    {
      name: 'Deluxe City View',
      slug: 'deluxe-city-view',
      description: 'Không gian mở rộng rãi với cửa sổ kính kịch trần ngắm trọn vẹn cảnh sắc lung linh của thành phố. Trang bị bồn tắm nằm và bàn làm việc sang trọng.',
      basePrice: 1150000,
      capacityAdults: 2,
      capacityChildren: 1,
      bedType: '1 Giường Super King hoặc 2 Giường đơn',
      roomSize: 36,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      ]),
      amenityNames: [
        'Wifi tốc độ cao miễn phí',
        'Điều hòa nhiệt độ 2 chiều',
        'Smart TV 55 inch 4K (Netflix/Youtube)',
        'Bồn tắm nằm cao cấp view kính',
        'Ban công riêng ngắm biển/thành phố',
        'Minibar & Tủ lạnh mini',
        'Bàn làm việc doanh nhân',
        'Két sắt điện tử an toàn',
      ],
    },
    {
      name: 'Executive Ocean Suite',
      slug: 'executive-ocean-suite',
      description: 'Căn hộ khách sạn thượng lưu với phòng khách và phòng ngủ tách biệt. Ban công góc ngắm biển ngoạn mục, bồn sục Jacuzzi và dịch vụ quản gia cao cấp.',
      basePrice: 2200000,
      capacityAdults: 2,
      capacityChildren: 2,
      bedType: '1 Giường Hoàng Đế Ultra-King',
      roomSize: 56,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80',
      ]),
      amenityNames: [
        'Wifi tốc độ cao miễn phí',
        'Điều hòa nhiệt độ 2 chiều',
        'Smart TV 55 inch 4K (Netflix/Youtube)',
        'Bồn tắm nằm cao cấp view kính',
        'Ban công riêng ngắm biển/thành phố',
        'Minibar & Tủ lạnh mini',
        'Bàn làm việc doanh nhân',
        'Két sắt điện tử an toàn',
        'Máy sấy tóc & Đồ vệ sinh cao cấp',
      ],
    },
    {
      name: 'President Family Villa',
      slug: 'president-family-villa',
      description: 'Biệt thự nghỉ dưỡng hoàng gia với 2 phòng ngủ lớn, phòng khách sang trọng và hồ bơi vô cực riêng tư. Điểm hẹn hoàn hảo cho gia đình hoặc kỳ nghỉ thượng lưu.',
      basePrice: 3800000,
      capacityAdults: 4,
      capacityChildren: 3,
      bedType: '2 Giường Super King + 1 Sofa Bed',
      roomSize: 88,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      ]),
      amenityNames: [
        'Wifi tốc độ cao miễn phí',
        'Điều hòa nhiệt độ 2 chiều',
        'Smart TV 55 inch 4K (Netflix/Youtube)',
        'Bồn tắm nằm cao cấp view kính',
        'Ban công riêng ngắm biển/thành phố',
        'Hồ bơi vô cực riêng biệt',
        'Minibar & Tủ lạnh mini',
        'Két sắt điện tử an toàn',
      ],
    },
  ];

  const createdRoomTypes = {};
  for (const rt of roomTypesData) {
    const { amenityNames, ...rest } = rt;
    const roomType = await prisma.roomType.create({ data: rest });
    createdRoomTypes[rt.slug] = roomType;

    for (const an of amenityNames) {
      if (createdAmenities[an]) {
        await prisma.roomTypeAmenity.create({
          data: {
            roomTypeId: roomType.id,
            amenityId: createdAmenities[an].id,
          },
        });
      }
    }
  }

  console.log('--- Tạo phòng vật lý (Physical Rooms: 10 Tầng, mỗi tầng 10 phòng = 100 phòng) ---');
  const physicalRooms = [];

  for (let floor = 1; floor <= 10; floor++) {
    // Xác định loại phòng theo phân tầng
    let rtSlug = 'standard-king-room';
    if (floor >= 4 && floor <= 6) {
      rtSlug = 'deluxe-city-view';
    } else if (floor >= 7 && floor <= 8) {
      rtSlug = 'executive-ocean-suite';
    } else if (floor >= 9 && floor <= 10) {
      rtSlug = 'president-family-villa';
    }

    const roomTypeId = createdRoomTypes[rtSlug].id;

    for (let r = 1; r <= 10; r++) {
      const roomNumStr = floor === 10
        ? `10${String(r).padStart(2, '0')}` // 1001 -> 1010
        : `${floor}${String(r).padStart(2, '0')}`; // 101 -> 110, 201 -> 210...

      // Phân bổ trạng thái vận hành thực tế
      let operationalStatus = 'READY';
      if (['201', '205', '401', '406', '503', '602', '701', '804', '902', '1001'].includes(roomNumStr)) {
        operationalStatus = 'OCCUPIED';
      } else if (['103', '108', '304', '409', '508', '706', '905'].includes(roomNumStr)) {
        operationalStatus = 'CLEANING';
      } else if (['105', '608', '809'].includes(roomNumStr)) {
        operationalStatus = 'MAINTENANCE';
      }

      physicalRooms.push({
        roomNumber: roomNumStr,
        floor,
        roomTypeId,
        operationalStatus,
      });
    }
  }

  const createdRooms = {};
  for (const pr of physicalRooms) {
    createdRooms[pr.roomNumber] = await prisma.room.create({ data: pr });
  }

  console.log('--- Tạo danh mục dịch vụ phụ ---');
  const extraServicesData = [
    { name: 'Buffet sáng hải sản quốc tế', unit: 'suất', price: 180000, description: 'Hơn 50 món Á - Âu và quầy hải sản tươi sống phục vụ từ 06:30 - 10:00 sáng.' },
    { name: 'Đưa đón sân bay 2 chiều (Xe riêng)', unit: 'chuyến', price: 350000, description: 'Xe Sedona / Fortuner đời mới đón trả tận cổng sân bay, có nước suối và khăn lạnh.' },
    { name: 'Liệu trình Spa & Massage toàn thân 60p', unit: 'lượt', price: 450000, description: 'Thư giãn cơ bắp với tinh dầu thiên nhiên và thảo dược cổ truyền.' },
    { name: 'Giặt ủi lấy nhanh trong 4 giờ', unit: 'kg', price: 70000, description: 'Giặt sấy thơm tho, ủi phẳng và giao tận phòng ngủ.' },
    { name: 'Thuê xe máy tay ga tự lái', unit: 'ngày', price: 150000, description: 'Xe Honda Vision/AirBlade đời mới kèm 2 nón bảo hiểm và áo mưa.' },
  ];

  const createdServices = {};
  for (const s of extraServicesData) {
    createdServices[s.name] = await prisma.extraService.create({ data: s });
  }

  console.log('--- Tạo đơn đặt phòng mẫu ---');
  // 1. Đơn đang lưu trú (Checked-in) gán phòng 401 (Deluxe City View)
  const today = new Date();
  const checkInDate1 = new Date(today);
  checkInDate1.setDate(today.getDate() - 1);
  const checkOutDate1 = new Date(today);
  checkOutDate1.setDate(today.getDate() + 2);

  const subTotal1 = (1150000 * 3) + 360000 + 450000;
  const vat1 = Math.round(subTotal1 * 0.08);

  const b1 = await prisma.booking.create({
    data: {
      bookingCode: 'TL-882341',
      userId: customer.id,
      customerName: 'Nguyễn Văn An',
      customerEmail: 'customer@gmail.com',
      customerPhone: '0912345678',
      checkInDate: checkInDate1,
      checkOutDate: checkOutDate1,
      adults: 2,
      children: 1,
      status: 'CHECKED_IN',
      totalRoomAmount: 1150000 * 3,
      totalServiceAmount: 360000 + 450000,
      vatAmount: vat1,
      surchargeAmount: 0,
      finalAmount: subTotal1 + vat1,
      paymentStatus: 'PARTIAL',
      specialRequests: 'Xin phòng tầng cao view thoáng không mùi thuốc lá.',
      checkedInAt: checkInDate1,
      items: {
        create: [
          {
            roomTypeId: createdRoomTypes['deluxe-city-view'].id,
            roomId: createdRooms['401'].id,
            quantity: 1,
            unitPrice: 1150000,
            nights: 3,
          },
        ],
      },
      payments: {
        create: [
          {
            paymentMethod: 'VNPAY_SIMULATOR',
            amount: 1150000 * 3,
            status: 'SUCCESS',
            transactionCode: 'VNP_TRANS_991823',
            note: 'Đã thanh toán trước 100% tiền phòng qua VNPay',
          },
        ],
      },
      serviceOrders: {
        create: [
          {
            extraServiceId: createdServices['Buffet sáng hải sản quốc tế'].id,
            quantity: 2,
            unitPrice: 180000,
            totalPrice: 360000,
            recordedBy: 'Mai Anh (Lễ tân)',
          },
          {
            extraServiceId: createdServices['Liệu trình Spa & Massage toàn thân 60p'].id,
            quantity: 1,
            unitPrice: 450000,
            totalPrice: 450000,
            recordedBy: 'Mai Anh (Lễ tân)',
          },
        ],
      },
    },
  });

  // 2. Đơn sắp tới đã xác nhận (CONFIRMED) phòng 701 (Executive Ocean Suite)
  const checkInDate2 = new Date(today);
  checkInDate2.setDate(today.getDate() + 3);
  const checkOutDate2 = new Date(today);
  checkOutDate2.setDate(today.getDate() + 5);

  const subTotal2 = 2200000 * 2;
  const vat2 = Math.round(subTotal2 * 0.08);

  const b2 = await prisma.booking.create({
    data: {
      bookingCode: 'TL-912304',
      customerName: 'Trần Thị Bích Ngọc',
      customerEmail: 'bichngoc@gmail.com',
      customerPhone: '0987654321',
      checkInDate: checkInDate2,
      checkOutDate: checkOutDate2,
      adults: 2,
      children: 2,
      status: 'CONFIRMED',
      totalRoomAmount: subTotal2,
      totalServiceAmount: 0,
      vatAmount: vat2,
      surchargeAmount: 0,
      finalAmount: subTotal2 + vat2,
      paymentStatus: 'PAID',
      specialRequests: 'Kỷ niệm ngày cưới, setup cánh hoa hồng giúp mình nhé.',
      items: {
        create: [
          {
            roomTypeId: createdRoomTypes['executive-ocean-suite'].id,
            roomId: createdRooms['701'].id,
            quantity: 1,
            unitPrice: 2200000,
            nights: 2,
          },
        ],
      },
      payments: {
        create: [
          {
            paymentMethod: 'QR_TRANSFER',
            amount: subTotal2 + vat2,
            status: 'SUCCESS',
            transactionCode: 'MB_QR_289381',
            note: 'Chuyển khoản QR ngân hàng',
          },
        ],
      },
    },
  });

  // 3. Đơn đã hoàn tất trong quá khứ (CHECKED_OUT) phòng 901
  const checkInDate3 = new Date(today);
  checkInDate3.setDate(today.getDate() - 7);
  const checkOutDate3 = new Date(today);
  checkOutDate3.setDate(today.getDate() - 5);

  const subTotal3 = (3800000 * 2) + 350000;
  const vat3 = Math.round(subTotal3 * 0.08);

  const b3 = await prisma.booking.create({
    data: {
      bookingCode: 'TL-721092',
      customerName: 'Hoàng Minh Quân',
      customerEmail: 'minhquan@yahoo.com',
      customerPhone: '0977112233',
      checkInDate: checkInDate3,
      checkOutDate: checkOutDate3,
      adults: 4,
      children: 1,
      status: 'CHECKED_OUT',
      totalRoomAmount: 3800000 * 2,
      totalServiceAmount: 350000,
      vatAmount: vat3,
      surchargeAmount: 0,
      finalAmount: subTotal3 + vat3,
      paymentStatus: 'PAID',
      checkedInAt: checkInDate3,
      checkedOutAt: checkOutDate3,
      items: {
        create: [
          {
            roomTypeId: createdRoomTypes['president-family-villa'].id,
            roomId: createdRooms['901'].id,
            quantity: 1,
            unitPrice: 3800000,
            nights: 2,
          },
        ],
      },
      payments: {
        create: [
          {
            paymentMethod: 'HOTEL_PAY',
            amount: subTotal3 + vat3,
            status: 'SUCCESS',
            transactionCode: 'POS_REC_44921',
            note: 'Thanh toán quẹt thẻ POS tại quầy lễ tân',
          },
        ],
      },
    },
  });

  // 4. Đơn đang lưu trú (Checked-in) phòng 201 (Standard King Room)
  const subTotal4 = 650000 * 2;
  const vat4 = Math.round(subTotal4 * 0.08);
  await prisma.booking.create({
    data: {
      bookingCode: 'TL-552190',
      customerName: 'Lê Hoàng Nam',
      customerEmail: 'hoangnam.le@gmail.com',
      customerPhone: '0933221100',
      checkInDate: checkInDate1,
      checkOutDate: checkOutDate1,
      adults: 2,
      children: 0,
      status: 'CHECKED_IN',
      totalRoomAmount: subTotal4,
      totalServiceAmount: 0,
      vatAmount: vat4,
      surchargeAmount: 0,
      finalAmount: subTotal4 + vat4,
      paymentStatus: 'PAID',
      checkedInAt: checkInDate1,
      items: {
        create: [
          {
            roomTypeId: createdRoomTypes['standard-king-room'].id,
            roomId: createdRooms['201'].id,
            quantity: 1,
            unitPrice: 650000,
            nights: 2,
          },
        ],
      },
      payments: {
        create: [
          {
            paymentMethod: 'MOMO',
            amount: subTotal4 + vat4,
            status: 'SUCCESS',
            transactionCode: 'MOMO_TRANS_552190',
            note: 'Thanh toán qua Ví điện tử MoMo',
          },
        ],
      },
    },
  });

  // 5. Đơn đang lưu trú (Checked-in) phòng 1001 (President Penthouse Suite)
  const subTotal5 = 3800000 * 3 + 450000;
  const vat5 = Math.round(subTotal5 * 0.08);
  await prisma.booking.create({
    data: {
      bookingCode: 'TL-663812',
      customerName: 'Phạm Quỳnh Nga',
      customerEmail: 'quynhnga.p@gmail.com',
      customerPhone: '0911889922',
      checkInDate: checkInDate1,
      checkOutDate: checkOutDate1,
      adults: 3,
      children: 1,
      status: 'CHECKED_IN',
      totalRoomAmount: 3800000 * 3,
      totalServiceAmount: 450000,
      vatAmount: vat5,
      surchargeAmount: 0,
      finalAmount: subTotal5 + vat5,
      paymentStatus: 'PAID',
      checkedInAt: checkInDate1,
      items: {
        create: [
          {
            roomTypeId: createdRoomTypes['president-family-villa'].id,
            roomId: createdRooms['1001'].id,
            quantity: 1,
            unitPrice: 3800000,
            nights: 3,
          },
        ],
      },
      payments: {
        create: [
          {
            paymentMethod: 'HOTEL_PAY',
            amount: subTotal5 + vat5,
            status: 'SUCCESS',
            transactionCode: 'POS_REC_663812',
            note: 'Thanh toán POS thẻ Visa Signature',
          },
        ],
      },
      serviceOrders: {
        create: [
          {
            extraServiceId: createdServices['Liệu trình Spa & Massage toàn thân 60p'].id,
            quantity: 1,
            unitPrice: 450000,
            totalPrice: 450000,
            recordedBy: 'Mai Anh (Lễ tân)',
          },
        ],
      },
    },
  });

  console.log('✅ Khởi tạo cơ sở dữ liệu mẫu thành công!');
}

main()
  .catch((e) => {
    console.error('Lỗi khi seed data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
