const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Tạo phiên thanh toán trực tuyến mô phỏng (VNPay Sandbox / MoMo / QR Pay)
const createPaymentIntent = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod = 'VNPAY_SIMULATOR' } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' });
    }

    const prefix = paymentMethod === 'MOMO' ? 'MOMO_' : (paymentMethod === 'QR_TRANSFER' ? 'QR_' : 'VNP_');
    const transactionCode = prefix + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const amount = booking.finalAmount;

    // Giả lập dữ liệu thanh toán MoMo / QR
    const qrData = `2|99|0901234567|THE LIEMS HOTEL||0|0|${amount}|${booking.bookingCode}|transfer_myqr`;

    const payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,
        paymentMethod,
        amount,
        status: 'PENDING',
        transactionCode,
        note: `Thanh toán trực tuyến qua ${paymentMethod} cho đơn ${booking.bookingCode}`,
      },
    });

    res.json({
      success: true,
      data: {
        paymentId: payment.id,
        transactionCode,
        amount,
        bookingCode: booking.bookingCode,
        customerName: booking.customerName,
        paymentMethod,
        qrData,
        paymentUrl: `/payment/simulate?code=${booking.bookingCode}&tx=${transactionCode}&amount=${amount}&method=${paymentMethod}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Xác nhận thanh toán thành công (Webhook / Callback từ cổng thanh toán)
const confirmPayment = async (req, res, next) => {
  try {
    const { transactionCode, status = 'SUCCESS' } = req.body;

    if (!transactionCode) {
      return res.status(400).json({ success: false, message: 'Thiếu mã giao dịch thanh toán.' });
    }

    const payment = await prisma.payment.findFirst({
      where: { transactionCode },
      include: { booking: true },
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch thanh toán.' });
    }

    // Cập nhật payment
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
        paidAt: new Date(),
      },
    });

    if (status === 'SUCCESS') {
      // Cập nhật booking sang CONFIRMED và PAID
      await prisma.booking.update({
        where: { id: payment.bookingId },
        data: {
          status: payment.booking.status === 'PENDING' ? 'CONFIRMED' : payment.booking.status,
          paymentStatus: 'PAID',
        },
      });
    }

    res.json({
      success: true,
      message: status === 'SUCCESS' ? 'Giao dịch thanh toán thành công!' : 'Giao dịch thanh toán thất bại.',
      data: {
        payment: updatedPayment,
        bookingCode: payment.booking.bookingCode,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
};
