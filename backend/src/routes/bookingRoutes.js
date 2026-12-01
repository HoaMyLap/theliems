const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/bookingController');
const { authenticate, authorize, optionalAuth } = require('../middlewares/authMiddleware');

// Công khai / Khách vãng lai & Đăng nhập
router.post('/', optionalAuth, createBooking);
router.get('/lookup', lookupBooking);
router.put('/:id/cancel', cancelBooking);

// Khách hàng có tài khoản
router.get('/my-bookings', authenticate, getMyBookings);

// Lễ tân & Admin
router.get('/', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getAllBookings);
router.get('/:id', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getBookingById);
router.get('/items/:itemId/available-rooms', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getAvailableRoomsForItem);
router.put('/items/:itemId/assign-room', authenticate, authorize('ADMIN', 'RECEPTIONIST'), assignRoom);
router.put('/:id/check-in', authenticate, authorize('ADMIN', 'RECEPTIONIST'), checkInBooking);
router.put('/:id/check-out', authenticate, authorize('ADMIN', 'RECEPTIONIST'), checkOutBooking);

module.exports = router;
