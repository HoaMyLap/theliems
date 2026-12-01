const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Helper tính lại tổng dịch vụ, thuế VAT 8% và tổng tiền trên Booking
const recalculateBookingTotals = async (bookingId) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { serviceOrders: true },
  });
  if (!booking) return null;

  const newServiceTotal = booking.serviceOrders.reduce((sum, so) => sum + so.totalPrice, 0);
  const subTotal = booking.totalRoomAmount + newServiceTotal + booking.surchargeAmount;
  const vatAmount = Math.round(subTotal * 0.08);
  const newFinal = subTotal + vatAmount;

  return prisma.booking.update({
    where: { id: bookingId },
    data: {
      totalServiceAmount: newServiceTotal,
      vatAmount,
      finalAmount: newFinal,
    },
  });
};

// Lấy danh sách dịch vụ phụ đang kinh doanh
const getExtraServices = async (req, res, next) => {
  try {
    const services = await prisma.extraService.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });
    res.json({ success: true, data: services });
  } catch (error) {
    next(error);
  }
};

// Admin / Lễ tân: Tạo dịch vụ phụ
const createExtraService = async (req, res, next) => {
  try {
    const { name, unit, price, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập tên dịch vụ.' });
    }
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ success: false, message: 'Đơn giá dịch vụ phải là số hợp lệ không âm.' });
    }

    const service = await prisma.extraService.create({
      data: {
        name: name.trim(),
        unit: (unit && unit.trim()) || 'lần',
        price: parsedPrice,
        description: description ? description.trim() : null,
      },
    });
    res.status(201).json({ success: true, message: 'Thêm dịch vụ phụ thành công!', data: service });
  } catch (error) {
    next(error);
  }
};

// Admin / Lễ tân: Sửa dịch vụ phụ
const updateExtraService = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { name, unit, price, description, isActive } = req.body;

    const existing = await prisma.extraService.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ cần sửa.' });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ success: false, message: 'Tên dịch vụ không được để trống.' });
    }

    let parsedPrice;
    if (price !== undefined) {
      parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ success: false, message: 'Đơn giá dịch vụ không hợp lệ.' });
      }
    }

    const service = await prisma.extraService.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : undefined,
        unit: unit !== undefined ? unit.trim() : undefined,
        price: parsedPrice,
        description: description !== undefined ? (description ? description.trim() : null) : undefined,
        isActive,
      },
    });
    res.json({ success: true, message: 'Cập nhật dịch vụ phụ thành công!', data: service });
  } catch (error) {
    next(error);
  }
};

// Admin / Lễ tân: Xóa dịch vụ phụ (xóa cứng nếu chưa phát sinh đơn, xóa mềm nếu đã có lịch sử hóa đơn)
const deleteExtraService = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.extraService.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ cần xóa.' });
    }

    if (existing._count.orders > 0) {
      await prisma.extraService.update({
        where: { id },
        data: { isActive: false },
      });
      return res.json({
        success: true,
        message: `Đã xóa dịch vụ "${existing.name}" khỏi danh mục kinh doanh (lịch sử hóa đơn cũ vẫn được bảo toàn).`,
      });
    }

    await prisma.extraService.delete({ where: { id } });
    res.json({ success: true, message: `Đã xóa dịch vụ "${existing.name}" thành công!` });
  } catch (error) {
    next(error);
  }
};

// Admin / Lễ tân: Lấy danh sách dịch vụ phát sinh đã ghi nhận
const getServiceOrders = async (req, res, next) => {
  try {
    const { bookingId } = req.query;
    const where = {};
    if (bookingId) where.bookingId = parseInt(bookingId);

    const orders = await prisma.serviceOrder.findMany({
      where,
      include: {
        extraService: true,
        booking: {
          select: {
            id: true,
            bookingCode: true,
            customerName: true,
            status: true,
            items: {
              include: {
                room: { select: { roomNumber: true, floor: true } },
              },
            },
          },
        },
      },
      orderBy: { orderedAt: 'desc' },
    });

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

// Lễ tân / Admin: Thêm dịch vụ phụ vào đơn phòng đang lưu trú
const addServiceToBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { extraServiceId, quantity = 1 } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' });
    }

    if (booking.status !== 'CHECKED_IN') {
      return res.status(400).json({ success: false, message: 'Chỉ có thể ghi nhận dịch vụ phụ cho khách đang lưu trú (Checked-in).' });
    }

    const service = await prisma.extraService.findUnique({
      where: { id: parseInt(extraServiceId) },
    });

    if (!service) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ phụ này.' });
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Số lượng sử dụng phải lớn hơn hoặc bằng 1.' });
    }

    const total = service.price * qty;

    const order = await prisma.serviceOrder.create({
      data: {
        bookingId: booking.id,
        extraServiceId: service.id,
        quantity: qty,
        unitPrice: service.price,
        totalPrice: total,
        recordedBy: req.user ? req.user.fullName : 'Lễ tân',
      },
      include: { extraService: true },
    });

    await recalculateBookingTotals(booking.id);

    res.status(201).json({
      success: true,
      message: `Đã thêm ${qty} ${service.unit} "${service.name}" vào hóa đơn phòng!`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// Lễ tân / Admin: Cập nhật số lượng dịch vụ phát sinh của phòng đang lưu trú
const updateServiceOrder = async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.orderId);
    const qty = parseInt(req.body.quantity);

    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Số lượng sử dụng phải lớn hơn hoặc bằng 1.' });
    }

    const existingOrder = await prisma.serviceOrder.findUnique({
      where: { id: orderId },
      include: { booking: true, extraService: true },
    });

    if (!existingOrder) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi dịch vụ phát sinh.' });
    }

    if (existingOrder.booking.status !== 'CHECKED_IN') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể chỉnh sửa dịch vụ phát sinh cho phòng đang lưu trú (Checked-in).',
      });
    }

    const updated = await prisma.serviceOrder.update({
      where: { id: orderId },
      data: {
        quantity: qty,
        totalPrice: existingOrder.unitPrice * qty,
      },
      include: { extraService: true },
    });

    await recalculateBookingTotals(existingOrder.bookingId);

    res.json({
      success: true,
      message: `Đã cập nhật số lượng "${existingOrder.extraService?.name}" thành ${qty}!`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Lễ tân / Admin: Xóa dịch vụ phát sinh khỏi hóa đơn phòng đang lưu trú
const deleteServiceOrder = async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.orderId);
    const existingOrder = await prisma.serviceOrder.findUnique({
      where: { id: orderId },
      include: { booking: true, extraService: true },
    });

    if (!existingOrder) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi dịch vụ phát sinh.' });
    }

    if (existingOrder.booking.status !== 'CHECKED_IN') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể xóa dịch vụ phát sinh cho phòng đang lưu trú (Checked-in).',
      });
    }

    await prisma.serviceOrder.delete({ where: { id: orderId } });
    await recalculateBookingTotals(existingOrder.bookingId);

    res.json({
      success: true,
      message: `Đã xóa "${existingOrder.extraService?.name}" khỏi hóa đơn phòng!`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExtraServices,
  createExtraService,
  updateExtraService,
  deleteExtraService,
  getServiceOrders,
  addServiceToBooking,
  updateServiceOrder,
  deleteServiceOrder,
};
