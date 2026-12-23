const crypto = require('crypto');
const { pool } = require('../config/db');
const { isValidPhone } = require('../utils/validators');

function generateOrderCode() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SE-${datePart}-${randomPart}`;
}

// POST /api/orders
// Places a Cash on Delivery order inside a MySQL transaction.
async function createOrder(req, res, next) {
  const customerName =
    typeof req.body.customerName === 'string' ? req.body.customerName.trim() : '';
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
  const deliveryAddress =
    typeof req.body.deliveryAddress === 'string'
      ? req.body.deliveryAddress.trim()
      : '';

  if (customerName.length < 2 || customerName.length > 120) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid customer name.',
    });
  }

  if (!isValidPhone(phone)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid phone number.',
    });
  }

  if (deliveryAddress.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a complete delivery address (at least 10 characters).',
    });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Lock product rows linked to this user's cart so concurrent checkouts cannot oversell stock.
    const [cartRows] = await connection.execute(
      `SELECT
         c.product_id,
         c.quantity,
         p.name,
         p.price,
         p.stock
       FROM cart_items c
       INNER JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (cartRows.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add products before placing an order.',
      });
    }

    // Verify stock and compute total strictly from authoritative DB prices.
    let totalAmount = 0;
    for (const item of cartRows) {
      if (item.stock < item.quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${item.name}". Available: ${item.stock}, requested: ${item.quantity}.`,
        });
      }
      totalAmount += Number(item.price) * Number(item.quantity);
    }

    totalAmount = Number(totalAmount.toFixed(2));
    const orderCode = generateOrderCode();

    const [orderResult] = await connection.execute(
      `INSERT INTO orders
         (order_code, user_id, customer_name, total_amount, delivery_address, phone, payment_method, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderCode,
        req.user.id,
        customerName,
        totalAmount,
        deliveryAddress,
        phone,
        'Cash on Delivery',
        'Pending',
      ]
    );

    const orderId = orderResult.insertId;

    // Insert order line items and decrement stock
    for (const item of cartRows) {
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, Number(item.price)]
      );

      await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // Clear the user's cart
    await connection.execute('DELETE FROM cart_items WHERE user_id = ?', [
      req.user.id,
    ]);

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        id: orderId,
        order_code: orderCode,
        customer_name: customerName,
        phone,
        delivery_address: deliveryAddress,
        payment_method: 'Cash on Delivery',
        total_amount: totalAmount,
        status: 'Pending',
      },
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

// GET /api/orders/my
async function getMyOrders(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
         o.id,
         o.order_code,
         o.customer_name,
         o.total_amount,
         o.delivery_address,
         o.phone,
         o.payment_method,
         o.status,
         o.created_at,
         COALESCE(SUM(oi.quantity), 0) AS item_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC, o.id DESC`,
      [req.user.id]
    );

    return res.json({
      success: true,
      orders: rows.map((row) => ({
        ...row,
        total_amount: Number(row.total_amount),
        item_count: Number(row.item_count),
      })),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/:id (accepts numeric order id or order_code like SE-20261219-AB12CD)
async function getOrderById(req, res, next) {
  try {
    const identifier = String(req.params.id || '').trim();
    const isNumericId = /^\d+$/.test(identifier);

    const [orders] = await pool.execute(
      `SELECT
         o.id,
         o.order_code,
         o.user_id,
         o.customer_name,
         o.total_amount,
         o.delivery_address,
         o.phone,
         o.payment_method,
         o.status,
         o.created_at,
         u.email AS account_email
       FROM orders o
       INNER JOIN users u ON u.id = o.user_id
       WHERE ${isNumericId ? 'o.id = ?' : 'o.order_code = ?'}`,
      [isNumericId ? Number(identifier) : identifier]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const order = orders[0];

    // Enforce ownership: regular users can ONLY view their own orders.
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own orders.',
      });
    }

    const [items] = await pool.execute(
      `SELECT
         oi.id,
         oi.product_id,
         oi.quantity,
         oi.price,
         p.name AS product_name,
         p.image AS product_image,
         p.category AS product_category
       FROM order_items oi
       INNER JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [order.id]
    );

    return res.json({
      success: true,
      order: {
        ...order,
        total_amount: Number(order.total_amount),
        items: items.map((item) => ({
          ...item,
          price: Number(item.price),
          line_total: Number((Number(item.price) * Number(item.quantity)).toFixed(2)),
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
};
