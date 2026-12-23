const { pool } = require('../config/db');
const {
  isPositiveInteger,
  isNonNegativeInteger,
  isValidImagePathOrUrl,
} = require('../utils/validators');

function validateProductInput(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : '';
  const price = Number(body.price);
  const stock = Number(body.stock);

  if (name.length < 2 || name.length > 150) {
    return { error: 'Product name must be between 2 and 150 characters.' };
  }
  if (description.length < 5) {
    return { error: 'Product description must be at least 5 characters.' };
  }
  if (!Number.isFinite(price) || price <= 0 || price > 9999999.99) {
    return { error: 'Price must be a positive number.' };
  }
  if (category.length < 2 || category.length > 80) {
    return { error: 'Category must be between 2 and 80 characters.' };
  }
  if (!isNonNegativeInteger(stock)) {
    return { error: 'Stock must be a whole number (0 or greater).' };
  }
  if (!isValidImagePathOrUrl(image)) {
    return {
      error: 'Please provide a valid image URL (http/https) or local path (/images/...).',
    };
  }

  return {
    data: {
      name,
      description,
      price: Number(price.toFixed(2)),
      image,
      category,
      stock,
    },
  };
}

// GET /api/products?search=&category=&sort=
async function getProducts(req, res, next) {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : '';

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('name LIKE ?');
      params.push(`%${search}%`);
    }

    if (category && category.toLowerCase() !== 'all') {
      conditions.push('category = ?');
      params.push(category);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Strict allow-list for ORDER BY clause
    let orderBy = 'ORDER BY created_at DESC, id DESC';
    if (sort === 'price_asc') orderBy = 'ORDER BY price ASC, id ASC';
    if (sort === 'price_desc') orderBy = 'ORDER BY price DESC, id DESC';
    if (sort === 'name_asc') orderBy = 'ORDER BY name ASC';

    const [rows] = await pool.execute(
      `SELECT id, name, description, price, image, category, stock, created_at
       FROM products
       ${whereClause}
       ${orderBy}`,
      params
    );

    return res.json({
      success: true,
      count: rows.length,
      products: rows,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/categories
async function getCategories(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT DISTINCT category FROM products ORDER BY category ASC'
    );
    return res.json({
      success: true,
      categories: rows.map((row) => row.category),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/:id
async function getProductById(req, res, next) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, name, description, price, image, category, stock, created_at
       FROM products
       WHERE id = ?`,
      [Number(req.params.id)]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.json({
      success: true,
      product: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/products (Admin only)
async function createProduct(req, res, next) {
  try {
    const { data, error } = validateProductInput(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const [result] = await pool.execute(
      `INSERT INTO products (name, description, price, image, category, stock)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.name, data.description, data.price, data.image, data.category, data.stock]
    );

    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [
      result.insertId,
    ]);

    return res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      product: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/products/:id (Admin only)
async function updateProduct(req, res, next) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const { data, error } = validateProductInput(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const [result] = await pool.execute(
      `UPDATE products
       SET name = ?, description = ?, price = ?, image = ?, category = ?, stock = ?
       WHERE id = ?`,
      [
        data.name,
        data.description,
        data.price,
        data.image,
        data.category,
        data.stock,
        Number(req.params.id),
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [
      Number(req.params.id),
    ]);

    return res.json({
      success: true,
      message: 'Product updated successfully.',
      product: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/products/:id (Admin only)
async function deleteProduct(req, res, next) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [
      Number(req.params.id),
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProducts,
  getCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
