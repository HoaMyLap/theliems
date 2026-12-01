const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getAllUsers,
  createUser,
  updateUserRole,
  deleteUser,
} = require('../controllers/userController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

// Client: Thông tin cá nhân & chỉnh sửa hồ sơ
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

// Admin: Quản lý toàn bộ người dùng
router.get('/', authenticate, authorize('ADMIN'), getAllUsers);
router.post('/', authenticate, authorize('ADMIN'), createUser);
router.put('/:id/role', authenticate, authorize('ADMIN'), updateUserRole);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteUser);

module.exports = router;
