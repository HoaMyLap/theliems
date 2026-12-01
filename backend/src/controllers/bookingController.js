const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { canBookRoomType, getAvailablePhysicalRooms } = require('../services/availabilityService');

function generateBookingCode() {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = 'TL-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Tạo đơn đặt phòng mới (Hỗ trợ cả Guest và Logged-in Customer)
const createBooking = async (req, res, next) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      checkInDate,
      checkOutDate,
      adults = 2,
      children = 0,
      specialRequests,
      items, // array of { roomTypeId, quantity }
      services = [], // optional array of { extraServiceId, quantity }
      paymentMethod = 'HOTEL_PAY', // HOTEL_PAY, VNPAY_SIMULATOR, QR_TRANSFER, MOMO
    } = req.body;

    // Kiểm tra chi tiết từng thuộc tính bắt buộc, trả về thông báo lỗi cụ thể
    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập họ và tên khách hàng.' });
    }

    if (!customerPhone || !customerPhone.trim()) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập số điện thoại liên hệ.' });
    }

    if (!customerEmail || !customerEmail.trim()) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập địa chỉ email nhận phiếu xác nhận.' });
    }

    if (!checkInDate) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ngày nhận phòng (checkInDate).' });
    }

    if (!checkOutDate) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ngày trả phòng (checkOutDate).' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (isNaN(checkIn.getTime())) {
      return res.status(400).json({ success: false, message: 'Định dạng ngày nhận phòng không hợp lệ.' });
    }

    if (isNaN(checkOut.getTime())) {
      return res.status(400).json({ success: false, message: 'Định dạng ngày trả phòng không hợp lệ.' });
    }

    if (checkIn >= checkOut) {
      return res.status(400).json({ success: false, message: 'Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ít nhất một loại phòng để đặt.' });
    }

    // Tính số đêm
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // 1. Kiểm tra tồn phòng từng loại phòng
    for (const item of items) {
      const isAvailable = await canBookRoomType(item.roomTypeId, item.quantity, checkInDate, checkOutDate);
      if (!isAvailable) {
        const rt = await prisma.roomType.findUnique({ where: { id: item.roomTypeId } });
        return res.status(400).json({
          success: false,
          message: `Rất tiếc! Loại phòng "${rt ? rt.name : ''}" không còn đủ ${item.quantity} phòng trống trong khoảng thời gian này.`,
        });
      }
    }

    // 2. Tính tiền phòng, dịch vụ đặt kèm & Thuế VAT 8%
    let totalRoomAmount = 0;
    const preparedItems = [];
    for (const item of items) {
      const rt = await prisma.roomType.findUnique({ where: { id: item.roomTypeId } });
      const itemTotal = rt.basePrice * item.quantity * nights;
      totalRoomAmount += itemTotal;
      preparedItems.push({
        roomTypeId: item.roomTypeId,
        quantity: item.quantity,
        unitPrice: rt.basePrice,
        nights,
      });
    }

    let totalServiceAmount = 0;
    const preparedServiceOrders = [];
    if (Array.isArray(services) && services.length > 0) {
      for (const s of services) {
        const svcId = parseInt(s.extraServiceId);
        const qty = parseInt(s.quantity) || 0;
        if (!svcId || qty < 1) continue;

        const svc = await prisma.extraService.findFirst({
          where: { id: svcId, isActive: true },
        });
        if (!svc) continue;

        const lineTotal = svc.price * qty;
        totalServiceAmount += lineTotal;
        preparedServiceOrders.push({
          extraServiceId: svc.id,
          quantity: qty,
          unitPrice: svc.price,
          totalPrice: lineTotal,
          recordedBy: 'Khách đặt kèm khi đặt phòng',
        });
      }
    }

    const subTotal = totalRoomAmount + totalServiceAmount;
    const vatAmount = Math.round(subTotal * 0.08); // Thuế VAT 8%
    const finalAmount = subTotal + vatAmount;

    // 3. Tạo booking code duy nhất
    let bookingCode = generateBookingCode();
    let isCodeUnique = false;
    while (!isCodeUnique) {
      const existing = await prisma.booking.findUnique({ where: { bookingCode } });
      if (!existing) isCodeUnique = true;
      else bookingCode = generateBookingCode();
    }

    const userId = req.user ? req.user.id : null;

    // 4. Lưu đơn đặt phòng (kèm dịch vụ đặt trước nếu có)
    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        userId,
        customerName,
        customerEmail,
        customerPhone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        adults: parseInt(adults),
        children: parseInt(children),
        specialRequests,
        status: paymentMethod === 'HOTEL_PAY' ? 'CONFIRMED' : 'PENDING',
        totalRoomAmount,
        totalServiceAmount,
        surchargeAmount: 0,
        vatAmount,
        finalAmount,
        paymentStatus: paymentMethod === 'HOTEL_PAY' ? 'UNPAID' : 'PENDING',
        items: {
          create: preparedItems,
        },
        ...(preparedServiceOrders.length > 0
          ? {
              serviceOrders: {
                create: preparedServiceOrders,
              },
            }
          : {}),
      },
      include: {
        items: {
          include: { roomType: true },
        },
        serviceOrders: {
          include: { extraService: true },
        },
      },
    });

    // 5. Nếu thanh toán tại khách sạn, tạo bản ghi thanh toán chờ
    if (paymentMethod === 'HOTEL_PAY') {
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          paymentMethod: 'HOTEL_PAY',
          amount: finalAmount,
          status: 'PENDING',
          note: 'Thanh toán tiền mặt/quẹt thẻ khi làm thủ tục nhận phòng (đã gồm 8% VAT)',
        },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Đặt phòng thành công! Mã đặt phòng của bạn là ' + bookingCode,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// Tra cứu đơn đặt phòng công khai bằng mã đặt phòng + Email hoặc SĐT
const lookupBooking = async (req, res, next) => {
  try {
    const { code, contact } = req.query;

    if (!code || !contact) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp Mã đặt phòng và Email hoặc Số điện thoại.' });
    }

    const cleanCode = code.trim().toUpperCase();
    const cleanContact = contact.trim().toLowerCase();

    const booking = await prisma.booking.findFirst({
      where: {
        bookingCode: cleanCode,
        OR: [
          { customerEmail: { equals: cleanContact } },
          { customerPhone: { equals: cleanContact } },
        ],
      },
      include: {
        items: {
          include: {
            roomType: true,
            room: true,
          },
        },
        serviceOrders: {
          include: { extraService: true },
        },
        payments: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng với thông tin đã cung cấp.' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// Lấy danh sách đặt phòng của tài khoản đang đăng nhập
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { roomType: true, room: true },
        },
        payments: true,
        serviceOrders: { include: { extraService: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

// Quản trị/Lễ tân: Lấy tất cả đơn đặt phòng (có lọc)
const getAllBookings = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { bookingCode: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { customerEmail: { contains: search } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        items: {
          include: { roomType: true, room: true },
        },
        payments: true,
        serviceOrders: { include: { extraService: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

// Chi tiết 1 đơn đặt phòng
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) },
      include: {
        items: {
          include: { roomType: true, room: true },
        },
        payments: true,
        serviceOrders: { include: { extraService: true } },
      },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// Hủy đặt phòng (áp dụng chính sách hủy 48h)
const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) },
      include: { items: true },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' });
    }

    if (booking.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Đơn đặt phòng này đã bị hủy trước đó.' });
    }

    if (booking.status === 'CHECKED_IN' || booking.status === 'CHECKED_OUT') {
      return res.status(400).json({ success: false, message: 'Không thể hủy đơn phòng đang hoặc đã lưu trú.' });
    }

    // Kiểm tra chính sách 48h
    const now = new Date();
    const checkIn = new Date(booking.checkInDate);
    const diffHours = (checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);

    let cancellationFee = 0;
    let policyNote = 'Hủy phòng miễn phí (Trước 48 giờ)';

    if (diffHours < 48) {
      // Tính phí 1 đêm đầu tiên hoặc 50%
      cancellationFee = booking.totalRoomAmount * 0.5;
      policyNote = 'Hủy phòng trễ trong vòng 48 giờ: Phí hủy 50% tiền phòng (' + cancellationFee.toLocaleString('vi-VN') + ' đ)';
    }

    // Cập nhật booking
    const updated = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: {
        status: 'CANCELLED',
        cancellationReason: reason ? `${reason} (${policyNote})` : policyNote,
        cancelledAt: now,
      },
    });

    // Nếu các items đã được gán số phòng, giải phóng phòng
    for (const item of booking.items) {
      if (item.roomId) {
        await prisma.bookingItem.update({
          where: { id: item.id },
          data: { roomId: null },
        });
      }
    }

    res.json({
      success: true,
      message: `Hủy phòng thành công. ${policyNote}`,
      data: {
        booking: updated,
        cancellationFee,
        policyNote,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Lễ tân: Lấy danh sách phòng khả dụng để gán cho 1 booking item
const getAvailableRoomsForItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const item = await prisma.bookingItem.findUnique({
      where: { id: parseInt(itemId) },
      include: { booking: true },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy mục đặt phòng.' });
    }

    const availableRooms = await getAvailablePhysicalRooms(
      item.roomTypeId,
      item.booking.checkInDate,
      item.booking.checkOutDate,
      item.booking.id
    );

    res.json({ success: true, data: availableRooms });
  } catch (error) {
    next(error);
  }
};

// Lễ tân: Gán phòng cụ thể (101, 102...) cho 1 booking item
const assignRoom = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { roomId } = req.body;

    const item = await prisma.bookingItem.findUnique({
      where: { id: parseInt(itemId) },
      include: { booking: true },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy mục đặt phòng.' });
    }

    const room = await prisma.room.findUnique({ where: { id: parseInt(roomId) } });
    if (!room) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phòng vật lý này.' });
    }

    if (room.roomTypeId !== item.roomTypeId) {
      return res.status(400).json({ success: false, message: 'Phòng được chọn không thuộc loại phòng khách đã đặt.' });
    }

    const updated = await prisma.bookingItem.update({
      where: { id: parseInt(itemId) },
      data: { roomId: room.id },
      include: { room: true },
    });

    res.json({
      success: true,
      message: `Đã gán thành công phòng ${room.roomNumber} cho đơn đặt phòng!`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Lễ tân: Thực hiện Check-in (Nhận phòng)
const checkInBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { earlyCheckInSurcharge = 0 } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) },
      include: { items: true },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' });
    }

    if (booking.status === 'CHECKED_IN') {
      return res.status(400).json({ success: false, message: 'Khách đã nhận phòng trước đó rồi.' });
    }

    if (booking.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Không thể nhận phòng cho đơn đã bị hủy.' });
    }

    // Kiểm tra tất cả items đã được gán số phòng chưa
    const unassigned = booking.items.find((i) => !i.roomId);
    if (unassigned) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng gán số phòng cụ thể (101, 102...) trước khi thực hiện nhận phòng.',
      });
    }

    // Cập nhật trạng thái các phòng sang OCCUPIED
    for (const item of booking.items) {
      await prisma.room.update({
        where: { id: item.roomId },
        data: { operationalStatus: 'OCCUPIED' },
      });
    }

    const newSurcharge = booking.surchargeAmount + parseFloat(earlyCheckInSurcharge || 0);
    const subTotal = booking.totalRoomAmount + booking.totalServiceAmount + newSurcharge;
    const vatAmount = Math.round(subTotal * 0.08); // Thuế VAT 8%
    const newFinalAmount = subTotal + vatAmount;

    const updated = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: {
        status: 'CHECKED_IN',
        checkedInAt: new Date(),
        surchargeAmount: newSurcharge,
        vatAmount,
        finalAmount: newFinalAmount,
      },
      include: {
        items: { include: { room: true, roomType: true } },
      },
    });

    res.json({
      success: true,
      message: 'Khách đã nhận phòng thành công!',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Lễ tân: Thực hiện Check-out (Trả phòng & Quyết toán hóa đơn)
const checkOutBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { lateCheckOutSurcharge = 0, paymentMethod = 'HOTEL_PAY' } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) },
      include: {
        items: true,
        serviceOrders: true,
        payments: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' });
    }

    if (booking.status !== 'CHECKED_IN') {
      return res.status(400).json({ success: false, message: 'Chỉ có thể làm thủ tục trả phòng cho đơn đang lưu trú (Checked-in).' });
    }

    // Tính toán tổng tiền & Thuế VAT 8%
    const totalServices = booking.serviceOrders.reduce((sum, so) => sum + so.totalPrice, 0);
    const newSurcharge = booking.surchargeAmount + parseFloat(lateCheckOutSurcharge || 0);
    const subTotal = booking.totalRoomAmount + totalServices + newSurcharge;
    const vatAmount = Math.round(subTotal * 0.08); // Thuế VAT 8%
    const finalAmount = subTotal + vatAmount;

    // Tổng tiền khách đã thanh toán thành công
    const paidAmount = booking.payments
      .filter((p) => p.status === 'SUCCESS')
      .reduce((sum, p) => sum + p.amount, 0);

    const remainingAmount = Math.max(0, finalAmount - paidAmount);

    // Nếu còn số dư phải thanh toán, tạo giao dịch thanh toán quầy
    if (remainingAmount > 0) {
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          paymentMethod,
          amount: remainingAmount,
          status: 'SUCCESS',
          transactionCode: 'SETTLE_' + Date.now(),
          note: 'Quyết toán khi trả phòng (Tiền phòng + Dịch vụ + Phụ thu + 8% VAT)',
        },
      });
    }

    // Đổi trạng thái các phòng sang CLEANING (Cần dọn dẹp)
    for (const item of booking.items) {
      if (item.roomId) {
        await prisma.room.update({
          where: { id: item.roomId },
          data: { operationalStatus: 'CLEANING' },
        });
      }
    }

    // Cập nhật booking sang CHECKED_OUT
    const updated = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: {
        status: 'CHECKED_OUT',
        checkedOutAt: new Date(),
        totalServiceAmount: totalServices,
        surchargeAmount: newSurcharge,
        vatAmount,
        finalAmount,
        paymentStatus: 'PAID',
      },
      include: {
        items: { include: { room: true, roomType: true } },
        serviceOrders: { include: { extraService: true } },
        payments: true,
      },
    });

    res.json({
      success: true,
      message: 'Làm thủ tục trả phòng và xuất hóa đơn thành công!',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  lookupBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  getAvailableRoomsForItem,
  assignRoom,
  checkInBooking,
  checkOutBooking,
};
