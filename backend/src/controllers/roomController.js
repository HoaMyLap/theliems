const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { checkAvailability, getAvailablePhysicalRooms } = require('../services/availabilityService');

// Lấy danh sách tất cả loại phòng công khai
const getAllRoomTypes = async (req, res, next) => {
  try {
    const { minPrice, maxPrice, adults } = req.query;

    const where = { isActive: true };
    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice.gte = parseFloat(minPrice);
      if (maxPrice) where.basePrice.lte = parseFloat(maxPrice);
    }
    if (adults) {
      where.capacityAdults = { gte: parseInt(adults) };
    }

    const roomTypes = await prisma.roomType.findMany({
      where,
      include: {
        amenities: {
          include: { amenity: true },
        },
        rooms: true,
      },
      orderBy: { basePrice: 'asc' },
    });

    const formatted = roomTypes.map((rt) => ({
      ...rt,
      images: JSON.parse(rt.images || '[]'),
      amenities: rt.amenities.map((a) => a.amenity),
      totalRooms: rt.rooms.filter((r) => r.operationalStatus !== 'MAINTENANCE').length,
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
};

// Tìm phòng theo khoảng ngày và số khách
const searchRooms = async (req, res, next) => {
  try {
    const { checkIn, checkOut, adults, children } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ngày nhận và ngày trả phòng.' });
    }

    const results = await checkAvailability(checkIn, checkOut, {
      adults: parseInt(adults) || 1,
      children: parseInt(children) || 0,
    });

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

// Lấy chi tiết 1 loại phòng
const getRoomTypeDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isNumeric = !isNaN(id);

    const roomType = await prisma.roomType.findFirst({
      where: isNumeric ? { id: parseInt(id) } : { slug: id },
      include: {
        amenities: {
          include: { amenity: true },
        },
        rooms: true,
      },
    });

    if (!roomType) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy loại phòng này.' });
    }

    const formatted = {
      ...roomType,
      images: JSON.parse(roomType.images || '[]'),
      amenities: roomType.amenities.map((a) => a.amenity),
      rooms: roomType.rooms,
    };

    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
};

// Admin: Tạo loại phòng mới
const createRoomType = async (req, res, next) => {
  try {
    const { name, slug, description, basePrice, capacityAdults, capacityChildren, bedType, roomSize, images, amenityIds } = req.body;

    const newRt = await prisma.roomType.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        description,
        basePrice: parseFloat(basePrice),
        capacityAdults: parseInt(capacityAdults) || 2,
        capacityChildren: parseInt(capacityChildren) || 0,
        bedType,
        roomSize: parseFloat(roomSize) || 25,
        images: JSON.stringify(images || []),
      },
    });

    if (amenityIds && Array.isArray(amenityIds)) {
      for (const aId of amenityIds) {
        await prisma.roomTypeAmenity.create({
          data: { roomTypeId: newRt.id, amenityId: aId },
        });
      }
    }

    res.status(201).json({ success: true, message: 'Tạo loại phòng thành công!', data: newRt });
  } catch (error) {
    next(error);
  }
};

// Admin: Cập nhật loại phòng
const updateRoomType = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, basePrice, capacityAdults, capacityChildren, bedType, roomSize, images, isActive } = req.body;

    const updated = await prisma.roomType.update({
      where: { id: parseInt(id) },
      data: {
        name,
        description,
        basePrice: basePrice !== undefined ? parseFloat(basePrice) : undefined,
        capacityAdults: capacityAdults !== undefined ? parseInt(capacityAdults) : undefined,
        capacityChildren: capacityChildren !== undefined ? parseInt(capacityChildren) : undefined,
        bedType,
        roomSize: roomSize !== undefined ? parseFloat(roomSize) : undefined,
        images: images !== undefined ? JSON.stringify(images) : undefined,
        isActive,
      },
    });

    res.json({ success: true, message: 'Cập nhật loại phòng thành công!', data: updated });
  } catch (error) {
    next(error);
  }
};

// Quản lý phòng vật lý (Physical Rooms)
const getPhysicalRooms = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        roomType: {
          select: { id: true, name: true, basePrice: true },
        },
      },
      orderBy: [{ floor: 'asc' }, { roomNumber: 'asc' }],
    });
    res.json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

const updatePhysicalRoomStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operationalStatus, notes } = req.body;

    const validStatuses = ['READY', 'CLEANING', 'MAINTENANCE', 'OCCUPIED'];
    if (operationalStatus && !validStatuses.includes(operationalStatus)) {
      return res.status(400).json({ success: false, message: 'Trạng thái phòng không hợp lệ.' });
    }

    const updated = await prisma.room.update({
      where: { id: parseInt(id) },
      data: {
        operationalStatus,
        notes,
      },
    });

    res.json({ success: true, message: 'Cập nhật trạng thái phòng thành công!', data: updated });
  } catch (error) {
    next(error);
  }
};

const createPhysicalRoom = async (req, res, next) => {
  try {
    const { roomNumber, roomTypeId, floor, operationalStatus, notes } = req.body;

    if (!roomNumber || !roomNumber.toString().trim()) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập số phòng.' });
    }
    if (!roomTypeId) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn hạng phòng.' });
    }

    const cleanRoomNumber = roomNumber.toString().trim();
    const existing = await prisma.room.findUnique({
      where: { roomNumber: cleanRoomNumber },
    });
    if (existing) {
      return res.status(400).json({ success: false, message: `Số phòng "${cleanRoomNumber}" đã tồn tại trong hệ thống.` });
    }

    const validStatuses = ['READY', 'CLEANING', 'MAINTENANCE', 'OCCUPIED'];
    const statusToUse = operationalStatus && validStatuses.includes(operationalStatus) ? operationalStatus : 'READY';

    const room = await prisma.room.create({
      data: {
        roomNumber: cleanRoomNumber,
        roomTypeId: parseInt(roomTypeId),
        floor: parseInt(floor) || 1,
        operationalStatus: statusToUse,
        notes: notes || null,
      },
      include: {
        roomType: {
          select: { id: true, name: true, basePrice: true },
        },
      },
    });
    res.status(201).json({ success: true, message: `Thêm phòng ${cleanRoomNumber} thành công!`, data: room });
  } catch (error) {
    next(error);
  }
};

const updatePhysicalRoom = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { roomNumber, roomTypeId, floor, operationalStatus, notes } = req.body;

    const currentRoom = await prisma.room.findUnique({ where: { id } });
    if (!currentRoom) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phòng cần sửa.' });
    }

    const updateData = {};
    if (roomNumber !== undefined) {
      const cleanRoomNumber = roomNumber.toString().trim();
      if (!cleanRoomNumber) {
        return res.status(400).json({ success: false, message: 'Số phòng không được để trống.' });
      }
      if (cleanRoomNumber !== currentRoom.roomNumber) {
        const duplicate = await prisma.room.findUnique({ where: { roomNumber: cleanRoomNumber } });
        if (duplicate) {
          return res.status(400).json({ success: false, message: `Số phòng "${cleanRoomNumber}" đã tồn tại.` });
        }
      }
      updateData.roomNumber = cleanRoomNumber;
    }

    if (roomTypeId !== undefined) {
      updateData.roomTypeId = parseInt(roomTypeId);
    }

    if (floor !== undefined) {
      const parsedFloor = parseInt(floor);
      if (isNaN(parsedFloor) || parsedFloor < 1) {
        return res.status(400).json({ success: false, message: 'Số tầng phải là số nguyên dương.' });
      }
      updateData.floor = parsedFloor;
    }

    if (operationalStatus !== undefined) {
      const validStatuses = ['READY', 'CLEANING', 'MAINTENANCE', 'OCCUPIED'];
      if (!validStatuses.includes(operationalStatus)) {
        return res.status(400).json({ success: false, message: 'Trạng thái phòng không hợp lệ.' });
      }
      updateData.operationalStatus = operationalStatus;
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const updated = await prisma.room.update({
      where: { id },
      data: updateData,
      include: {
        roomType: {
          select: { id: true, name: true, basePrice: true },
        },
      },
    });

    res.json({ success: true, message: `Cập nhật thông tin phòng ${updated.roomNumber} thành công!`, data: updated });
  } catch (error) {
    next(error);
  }
};

const deletePhysicalRoom = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        bookingItems: {
          include: {
            booking: {
              select: { id: true, bookingCode: true, status: true },
            },
          },
        },
      },
    });

    if (!room) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phòng cần xóa.' });
    }

    if (room.operationalStatus === 'OCCUPIED') {
      return res.status(400).json({
        success: false,
        message: `Phòng ${room.roomNumber} đang có khách lưu trú, không thể xóa!`,
      });
    }

    const activeBookingItem = room.bookingItems.find((item) =>
      ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(item.booking?.status)
    );
    if (activeBookingItem) {
      return res.status(400).json({
        success: false,
        message: `Phòng ${room.roomNumber} đang được gán cho đơn ${activeBookingItem.booking.bookingCode}, không thể xóa!`,
      });
    }

    await prisma.$transaction([
      prisma.bookingItem.updateMany({
        where: { roomId: id },
        data: { roomId: null },
      }),
      prisma.room.delete({
        where: { id },
      }),
    ]);

    res.json({ success: true, message: `Đã xóa phòng ${room.roomNumber} thành công!` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRoomTypes,
  searchRooms,
  getRoomTypeDetail,
  createRoomType,
  updateRoomType,
  getPhysicalRooms,
  updatePhysicalRoomStatus,
  createPhysicalRoom,
  updatePhysicalRoom,
  deletePhysicalRoom,
};
