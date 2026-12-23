const { pool } = require('../config/db');
const {
  isPositiveInteger,
  VALID_ORDER_STATUSES,
} = require('../utils/validators');

// GET /api/admin/stats
async function getDashboardStats(req, res, next) {
  try {
    const [[productStats]] = await pool.execute(
      'SELECT COUNT(*) AS total_products FROM products'
    );
    const [[orderStats]] = await pool.execute(
      `SELECT
         COUNT(*) AS total_orders,
         COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_orders,
         COALESCE(SUM(CASE WHEN status = 'Delivered' THEN total_amount ELSE 0 END), 0) AS total_sales
       FROM orders`
    );
    const [[userStats]] = await pool.execute(
      'SELECT COUNT(*) AS registered_users FROM users WHERE role = ?',
      ['user']
    );

    const [recentOrders] = await pool.execute(
      `SELECT
         o.id,
         o.order_code,
         o.customer_name,
         o.total_amount,
         o.status,
         o.created_at,
         u.email AS account_email
       FROM orders o
       INNER JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT 5`
    );

    const [lowStockProducts] = await pool.execute(
      `SELECT id, name, category, stock, price
       FROM products
       WHERE stock <= 10
       ORDER BY stock ASC
       LIMIT 5`
    );

    return res.json({
      success: true,
      stats: {
        totalProducts: Number(productStats.total_products),
        totalOrders: Number(orderStats.total_orders),
        pendingOrders: Number(orderStats.pending_orders),
        registeredUsers: Number(userStats.registered_users),
        totalSales: Number(Number(orderStats.total_sales).toFixed(2)),
      },
      recentOrders: recentOrders.map((row) => ({
        ...row,
        total_amount: Number(row.total_amount),
      })),
      lowStockProducts,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/admin/orders?status=
async function getAllOrders(req, res, next) {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const params = [];
    let whereClause = '';

    if (status && status !== 'All') {
      if (!VALID_ORDER_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid order status filter.',
        });
      }
      whereClause = 'WHERE o.status = ?';
      params.push(status);
    }

    const [rows] = await pool.execute(
      `SELECT
         o.id,
         o.order_code,
         o.user_id,
         o.customer_name,
         o.phone,
         o.delivery_address,
         o.total_amount,
         o.payment_method,
         o.status,
         o.created_at,
         u.email AS account_email,
         COALESCE(SUM(oi.quantity), 0) AS item_count
       FROM orders o
       INNER JOIN users u ON u.id = o.user_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       ${whereClause}
       GROUP BY o.id
       ORDER BY o.created_at DESC, o.id DESC`,
      params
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

// PATCH /api/admin/orders/:id/status
async function updateOrderStatus(req, res, next) {
  const orderId = Number(req.params.id);
  const newStatus = typeof req.body.status === 'string' ? req.body.status.trim() : '';

  if (!isPositiveInteger(orderId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid order ID.',
    });
  }

  if (!VALID_ORDER_STATUSES.includes(newStatus)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${VALID_ORDER_STATUSES.join(', ')}.`,
    });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      'SELECT id, order_code, status FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );

    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const previousStatus = orders[0].status;
    if (previousStatus === newStatus) {
      await connection.commit();
      return res.json({
        success: true,
        message: `Order status is already "${newStatus}".`,
        order: orders[0],
      });
    }

    // Restore stock if cancelling an active order
    if (previousStatus !== 'Cancelled' && newStatus === 'Cancelled') {
      const [items] = await connection.execute(
        'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
        [orderId]
      );
      for (const item of items) {
        await connection.execute(
          'UPDATE products SET stock = stock + ? WHERE id = ?',
          [item.quantity, item.product_id]
        );
      }
    }

    // Re-deduct stock if re-activating a cancelled order
    if (previousStatus === 'Cancelled' && newStatus !== 'Cancelled') {
      const [items] = await connection.execute(
        `SELECT oi.product_id, oi.quantity, p.name, p.stock
         FROM order_items oi
         INNER JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?
         FOR UPDATE`,
        [orderId]
      );
      for (const item of items) {
        if (item.stock < item.quantity) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            message: `Cannot reactivate order: insufficient stock for "${item.name}" (available: ${item.stock}).`,
          });
        }
      }
      for (const item of items) {
        await connection.execute(
          'UPDATE products SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.product_id]
        );
      }
    }

    await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [
      newStatus,
      orderId,
    ]);

    await connection.commit();

    return res.json({
      success: true,
      message: `Order ${orders[0].order_code} updated to "${newStatus}".`,
      order: {
        id: orderId,
        order_code: orders[0].order_code,
        status: newStatus,
      },
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
};
