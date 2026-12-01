const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Tổng số đơn đặt phòng
    const totalBookings = await prisma.booking.count();

    // 2. Thống kê theo trạng thái đơn
    const bookingsByStatus = await prisma.booking.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    // 3. Doanh thu thực thu (tổng các khoản thanh toán SUCCESS)
    const paidPayments = await prisma.payment.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
    });
    const totalActualRevenue = paidPayments._sum.amount || 0;

    // 4. Tổng giá trị đơn đặt (không tính đơn hủy)
    const validBookings = await prisma.booking.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { finalAmount: true },
    });
    const totalEstimatedRevenue = validBookings._sum.finalAmount || 0;

    // 5. Thống kê phòng vật lý theo trạng thái
    const rooms = await prisma.room.findMany();
    const totalRooms = rooms.length;
    const readyRooms = rooms.filter((r) => r.operationalStatus === 'READY').length;
    const cleaningRooms = rooms.filter((r) => r.operationalStatus === 'CLEANING').length;
    const occupiedRooms = rooms.filter((r) => r.operationalStatus === 'OCCUPIED').length;
    const maintenanceRooms = rooms.filter((r) => r.operationalStatus === 'MAINTENANCE').length;

    // Công suất phòng hiện tại
    const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : 0;

    // 6. Top loại phòng được đặt nhiều nhất
    const popularRoomTypes = await prisma.bookingItem.groupBy({
      by: ['roomTypeId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const populatedPopular = await Promise.all(
      popularRoomTypes.map(async (p) => {
        const rt = await prisma.roomType.findUnique({ where: { id: p.roomTypeId } });
        return {
          roomTypeId: p.roomTypeId,
          name: rt ? rt.name : 'Unknown',
          bookedQuantity: p._sum.quantity,
        };
      })
    );

    res.json({
      success: true,
      data: {
        totalBookings,
        totalActualRevenue,
        totalEstimatedRevenue,
        totalRooms,
        readyRooms,
        cleaningRooms,
        occupiedRooms,
        maintenanceRooms,
        occupancyRate: parseFloat(occupancyRate),
        bookingsByStatus: bookingsByStatus.reduce((acc, curr) => {
          acc[curr.status] = curr._count.id;
          return acc;
        }, {}),
        popularRoomTypes: populatedPopular,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getRevenueChart = async (req, res, next) => {
  try {
    // Lấy doanh thu các thanh toán thành công trong 6 tháng gần nhất
    const payments = await prisma.payment.findMany({
      where: { status: 'SUCCESS' },
      select: { amount: true, paidAt: true },
      orderBy: { paidAt: 'asc' },
    });

    // Gom nhóm theo tháng
    const monthlyRevenue = {};
    for (const p of payments) {
      const d = new Date(p.paidAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyRevenue[key] = (monthlyRevenue[key] || 0) + p.amount;
    }

    const chartData = Object.keys(monthlyRevenue).map((month) => ({
      month,
      revenue: monthlyRevenue[month],
    }));

    res.json({ success: true, data: chartData });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRevenueChart,
};
