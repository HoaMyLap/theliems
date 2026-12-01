const express = require('express');
const router = express.Router();
const { getDashboardStats, getRevenueChart } = require('../controllers/reportController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

router.get('/dashboard', authenticate, authorize('ADMIN'), getDashboardStats);
router.get('/revenue-chart', authenticate, authorize('ADMIN'), getRevenueChart);

module.exports = router;
