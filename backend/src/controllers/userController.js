const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Lấy thông tin cá nhân kèm cấp bậc thành viên & tổng đơn
const getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        bookings: {
          select: { id: true, finalAmount: true, status: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    const totalBookings = user.bookings.length;
    const totalSpent = user.bookings
      .filter((b) => b.status === 'CHECKED_OUT' || b.status === 'CHECKED_IN' || b.status === 'CONFIRMED')
      .reduce((sum, b) => sum + b.finalAmount, 0);

    // Tính điểm thành viên: 10.000 đ = 1 điểm
    const loyaltyPoints = Math.floor(totalSpent / 10000);
    let membershipTier = 'Thành viên Đồng (Bronze)';
    if (loyaltyPoints >= 500) membershipTier = 'Thành viên Kim Cương (Diamond)';
    else if (loyaltyPoints >= 200) membershipTier = 'Thành viên Bạch Kim (Platinum)';
    else if (loyaltyPoints >= 50) membershipTier = 'Thành viên Vàng (Gold)';

    const { bookings, ...userInfo } = user;

    res.json({
      success: true,
      data: {
        ...userInfo,
        totalBookings,
        totalSpent,
        loyaltyPoints,
        membershipTier,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Cập nhật thông tin cá nhân & đổi mật khẩu
const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    const updateData = {};
    if (fullName) updateData.fullName = fullName.trim();
    if (phone !== undefined) updateData.phone = phone.trim();

    // Nếu có đổi mật khẩu
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu mới.' });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
      }
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(newPassword, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    res.json({
      success: true,
      message: 'Cập nhật thông tin cá nhân thành công!',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Lấy danh sách tất cả người dùng
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const where = {};

    if (role && role !== 'ALL') {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = users.map((u) => ({
      ...u,
      totalBookings: u._count.bookings,
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
};

// Admin: Tạo tài khoản nhân viên / người dùng mới
const createUser = async (req, res, next) => {
  try {
    const { email, password, fullName, phone, role } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ email, mật khẩu và họ tên.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email này đã tồn tại trên hệ thống.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        phone: phone || null,
        role: role || 'CUSTOMER',
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Tạo tài khoản thành công!',
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Cập nhật vai trò (Role)
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['ADMIN', 'RECEPTIONIST', 'CUSTOMER'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Vai trò người dùng không hợp lệ.' });
    }

    if (parseInt(id) === req.user.id && role !== 'ADMIN') {
      return res.status(400).json({ success: false, message: 'Không thể tự hạ quyền tài khoản Admin đang đăng nhập.' });
    }

    const updated = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { role },
      select: { id: true, email: true, fullName: true, role: true },
    });

    res.json({
      success: true,
      message: `Cập nhật vai trò thành công cho ${updated.fullName}!`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Xóa tài khoản
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetId = parseInt(id);

    if (targetId === req.user.id) {
      return res.status(400).json({ success: false, message: 'Bạn không thể tự xóa tài khoản của chính mình.' });
    }

    // Kiểm tra xem user có đơn đặt phòng không
    const bookingCount = await prisma.booking.count({ where: { userId: targetId } });
    if (bookingCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa tài khoản này vì đã có ${bookingCount} đơn đặt phòng liên kết trong hệ thống.`,
      });
    }

    await prisma.user.delete({ where: { id: targetId } });

    res.json({
      success: true,
      message: 'Đã xóa tài khoản người dùng thành công.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  createUser,
  updateUserRole,
  deleteUser,
};
