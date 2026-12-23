const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrderById,
} = require('../controllers/orderController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// All order endpoints require authentication
router.use(authenticate);

router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);

module.exports = router;
