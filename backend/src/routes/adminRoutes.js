const express = require('express');
const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorizeRoles('admin'));

router.get('/stats', getDashboardStats);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

module.exports = router;
