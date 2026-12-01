const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/roomController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

// Công khai
router.get('/types', getAllRoomTypes);
router.get('/search', searchRooms);
router.get('/types/:id', getRoomTypeDetail);

// Quản lý buồng phòng (Lễ tân / Admin)
router.get('/physical', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getPhysicalRooms);
router.put('/physical/:id/status', authenticate, authorize('ADMIN', 'RECEPTIONIST'), updatePhysicalRoomStatus);
router.post('/physical', authenticate, authorize('ADMIN'), createPhysicalRoom);
router.put('/physical/:id', authenticate, authorize('ADMIN'), updatePhysicalRoom);
router.delete('/physical/:id', authenticate, authorize('ADMIN'), deletePhysicalRoom);

// Quản trị loại phòng (Admin)
router.post('/types', authenticate, authorize('ADMIN'), createRoomType);
router.put('/types/:id', authenticate, authorize('ADMIN'), updateRoomType);

module.exports = router;
