const { pool } = require('../config/db');
const { isPositiveInteger, isNonNegativeInteger } = require('../utils/validators');

/**
 * Fetches a user's cart items with live product prices and stock from MySQL,
 * calculating subtotal and total strictly on the server.
 */
async function buildCartResponse(userId) {
  const [rows] = await pool.execute(
    `SELECT
       c.product_id,
       c.quantity,
       p.name,
       p.price,
       p.image,
       p.category,
       p.stock
     FROM cart_items c
     INNER JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );

  let subtotal = 0;
  let totalItems = 0;
  let hasStockIssue = false;

  const items = rows.map((row) => {
    const lineTotal = Number((Number(row.price) * Number(row.quantity)).toFixed(2));
    subtotal += lineTotal;
    totalItems += Number(row.quantity);
    const outOfStock = row.stock === 0;
    const exceedsStock = row.quantity > row.stock;
    if (outOfStock || exceedsStock) {
      hasStockIssue = true;
    }

    return {
      product_id: row.product_id,
      name: row.name,
      price: Number(row.price),
      image: row.image,
      category: row.category,
      stock: Number(row.stock),
      quantity: Number(row.quantity),
      line_total: lineTotal,
      out_of_stock: outOfStock,
      exceeds_stock: exceedsStock,
    };
  });

  subtotal = Number(subtotal.toFixed(2));

  return {
    items,
    totalItems,
    subtotal,
    totalAmount: subtotal, // Free delivery for Cash on Delivery demo
    hasStockIssue,
  };
}

// GET /api/cart
async function getCart(req, res, next) {
  try {
    const cart = await buildCartResponse(req.user.id);
    return res.json({
      success: true,
      cart,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/cart
async function addToCart(req, res, next) {
  try {
    const productId = Number(req.body.productId);
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!isPositiveInteger(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid productId is required.',
      });
    }

    if (!isPositiveInteger(quantity)) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number.',
      });
    }

    const [products] = await pool.execute(
      'SELECT id, name, stock FROM products WHERE id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const product = products[0];
    if (product.stock === 0) {
      return res.status(400).json({
        success: false,
        message: `"${product.name}" is currently out of stock.`,
      });
    }

    const [existingRows] = await pool.execute(
      'SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, productId]
    );

    const currentQty = existingRows.length > 0 ? Number(existingRows[0].quantity) : 0;
    const newQty = currentQty + quantity;

    if (newQty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of "${product.name}" available in stock. You already have ${currentQty} in your cart.`,
      });
    }

    await pool.execute(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
      [req.user.id, productId, newQty]
    );

    const cart = await buildCartResponse(req.user.id);
    return res.status(201).json({
      success: true,
      message: `Added "${product.name}" to your cart.`,
      cart,
    });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/cart/:productId
async function updateCartItem(req, res, next) {
  try {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body.quantity);

    if (!isPositiveInteger(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    if (!isNonNegativeInteger(quantity)) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a whole number (0 or greater).',
      });
    }

    if (quantity === 0) {
      await pool.execute(
        'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
        [req.user.id, productId]
      );
      const cart = await buildCartResponse(req.user.id);
      return res.json({
        success: true,
        message: 'Item removed from cart.',
        cart,
      });
    }

    const [products] = await pool.execute(
      'SELECT id, name, stock FROM products WHERE id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const product = products[0];
    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of "${product.name}" available in stock.`,
      });
    }

    const [result] = await pool.execute(
      'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
      [quantity, req.user.id, productId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in your cart.',
      });
    }

    const cart = await buildCartResponse(req.user.id);
    return res.json({
      success: true,
      message: 'Cart updated.',
      cart,
    });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/cart/:productId
async function removeCartItem(req, res, next) {
  try {
    const productId = Number(req.params.productId);
    if (!isPositiveInteger(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    await pool.execute(
      'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, productId]
    );

    const cart = await buildCartResponse(req.user.id);
    return res.json({
      success: true,
      message: 'Item removed from cart.',
      cart,
    });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/cart
async function clearCart(req, res, next) {
  try {
    await pool.execute('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    const cart = await buildCartResponse(req.user.id);
    return res.json({
      success: true,
      message: 'Cart cleared.',
      cart,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
