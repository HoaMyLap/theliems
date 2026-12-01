const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Kiểm tra số lượng phòng khả dụng của từng loại phòng trong khoảng ngày [checkIn, checkOut]
 */
async function checkAvailability(checkInDateStr, checkOutDateStr, guests = { adults: 1, children: 0 }) {
  const checkIn = new Date(checkInDateStr);
  const checkOut = new Date(checkOutDateStr);

  if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
    throw new Error('Định dạng ngày nhận/trả phòng không hợp lệ.');
  }

  if (checkIn >= checkOut) {
    throw new Error('Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.');
  }

  // 1. Lấy tất cả loại phòng đang kinh doanh
  const roomTypes = await prisma.roomType.findMany({
    where: {
      isActive: true,
      capacityAdults: { gte: guests.adults || 1 },
    },
    include: {
      rooms: true,
      amenities: {
        include: {
          amenity: true,
        },
      },
    },
  });

  // 2. Tìm tất cả booking đang hoạt động có khoảng thời gian giao nhau
  // Overlap condition: booking.checkInDate < checkOut AND booking.checkOutDate > checkIn
  const overlappingBookings = await prisma.booking.findMany({
    where: {
      status: {
        in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'],
      },
      checkInDate: {
        lt: checkOut,
      },
      checkOutDate: {
        gt: checkIn,
      },
    },
    include: {
      items: true,
    },
  });

  // 3. Tính toán số phòng đã bị giữ cho từng loại phòng
  const bookedCountsByRoomType = {};
  for (const b of overlappingBookings) {
    for (const item of b.items) {
      bookedCountsByRoomType[item.roomTypeId] = (bookedCountsByRoomType[item.roomTypeId] || 0) + item.quantity;
    }
  }

  // 4. Tính số phòng còn trống thực tế
  const result = roomTypes.map((rt) => {
    // Chỉ đếm các phòng không ở trạng thái bảo trì lâu dài
    const operationalRooms = rt.rooms.filter((r) => r.operationalStatus !== 'MAINTENANCE');
    const totalRooms = operationalRooms.length;
    const booked = bookedCountsByRoomType[rt.id] || 0;
    const available = Math.max(0, totalRooms - booked);

    return {
      ...rt,
      images: JSON.parse(rt.images || '[]'),
      amenities: rt.amenities.map((a) => a.amenity),
      totalRooms,
      bookedCount: booked,
      availableCount: available,
      isAvailable: available > 0,
    };
  });

  return result;
}

/**
 * Kiểm tra xem 1 loại phòng cụ thể có đủ số lượng trong khoảng ngày không
 */
async function canBookRoomType(roomTypeId, quantity, checkInDateStr, checkOutDateStr) {
  const checkIn = new Date(checkInDateStr);
  const checkOut = new Date(checkOutDateStr);

  const roomType = await prisma.roomType.findUnique({
    where: { id: roomTypeId },
    include: { rooms: true },
  });

  if (!roomType || !roomType.isActive) return false;

  const operationalRooms = roomType.rooms.filter((r) => r.operationalStatus !== 'MAINTENANCE');
  const total = operationalRooms.length;

  const overlappingBookings = await prisma.booking.findMany({
    where: {
      status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
      checkInDate: { lt: checkOut },
      checkOutDate: { gt: checkIn },
      items: {
        some: { roomTypeId: roomTypeId },
      },
    },
    include: {
      items: {
        where: { roomTypeId: roomTypeId },
      },
    },
  });

  let booked = 0;
  for (const b of overlappingBookings) {
    for (const item of b.items) {
      booked += item.quantity;
    }
  }

  return (total - booked) >= quantity;
}

/**
 * Tìm danh sách phòng vật lý sẵn sàng để gán cho đơn
 */
async function getAvailablePhysicalRooms(roomTypeId, checkIn, checkOut, excludeBookingId = null) {
  const rooms = await prisma.room.findMany({
    where: {
      roomTypeId: roomTypeId,
      operationalStatus: { in: ['READY', 'CLEANING'] },
    },
  });

  // Tìm các phòng đã được gán (roomId != null) trong các booking giao nhau
  const overlappingItems = await prisma.bookingItem.findMany({
    where: {
      roomTypeId: roomTypeId,
      roomId: { not: null },
      booking: {
        id: excludeBookingId ? { not: excludeBookingId } : undefined,
        status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
        checkInDate: { lt: checkOut },
        checkOutDate: { gt: checkIn },
      },
    },
    select: { roomId: true },
  });

  const occupiedRoomIds = new Set(overlappingItems.map((i) => i.roomId));
  return rooms.filter((r) => !occupiedRoomIds.has(r.id));
}

module.exports = {
  checkAvailability,
  canBookRoomType,
  getAvailablePhysicalRooms,
};
