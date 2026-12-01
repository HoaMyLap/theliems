const express = require('express');
const router = express.Router();
const {
  getExtraServices,
  createExtraService,
  updateExtraService,
  deleteExtraService,
  getServiceOrders,
  addServiceToBooking,
  updateServiceOrder,
  deleteServiceOrder,
} = require('../controllers/serviceController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

// Danh mục dịch vụ phụ (Nhân viên Lễ tân & Admin đều quản lý được)
router.get('/', getExtraServices);
router.post('/', authenticate, authorize('ADMIN', 'RECEPTIONIST'), createExtraService);
router.put('/:id', authenticate, authorize('ADMIN', 'RECEPTIONIST'), updateExtraService);
router.delete('/:id', authenticate, authorize('ADMIN', 'RECEPTIONIST'), deleteExtraService);

// Quản lý dịch vụ phát sinh theo phòng (Service Orders)
router.get('/orders', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getServiceOrders);
router.post('/booking/:bookingId', authenticate, authorize('ADMIN', 'RECEPTIONIST'), addServiceToBooking);
router.put('/orders/:orderId', authenticate, authorize('ADMIN', 'RECEPTIONIST'), updateServiceOrder);
router.delete('/orders/:orderId', authenticate, authorize('ADMIN', 'RECEPTIONIST'), deleteServiceOrder);

module.exports = router;
