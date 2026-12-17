import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const ORDER_STATUSES = ['Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

app.use(cors());
app.use(express.json());

// Simple password hashing using Node built-in crypto (no extra library needed)
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, originalHash] = String(storedHash).split(':');
  if (!salt || !originalHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* ---------------- AUTH ROUTES (MySQL users table) ---------------- */

// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone = '', address = '' } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const cleanPhone = String(phone ?? '').trim();
    const cleanAddress = String(address ?? '').trim();
    const passwordHash = hashPassword(password);
    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
      [name.trim(), cleanEmail, passwordHash, 'customer', cleanPhone, cleanAddress]
    );

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      email: cleanEmail,
      role: 'customer',
      phone: cleanPhone,
      address: cleanAddress,
      joinedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login user (customer or admin)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [
      email.trim().toLowerCase(),
    ]);

    if (rows.length === 0 || !verifyPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = rows[0];
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      joinedAt: user.created_at,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
app.put('/api/auth/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone = '', address = '' } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name is required.' });
    }

    await db.query('UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?', [
      name.trim(),
      String(phone ?? '').trim(),
      String(address ?? '').trim(),
      id,
    ]);

    const [rows] = await db.query(
      'SELECT id, name, email, role, phone, address, created_at AS joinedAt FROM users WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------------- ORDER ROUTES (MySQL orders + order_items) ---------------- */

// Get all orders (or filter by ?userId= for My Orders)
app.get('/api/orders', async (req, res) => {
  try {
    const { userId } = req.query;
    const sql = userId
      ? 'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC'
      : 'SELECT * FROM orders ORDER BY created_at DESC';

    const [orderRows] = userId ? await db.query(sql, [userId]) : await db.query(sql);

    if (orderRows.length === 0) {
      return res.json([]);
    }

    const orderIds = orderRows.map((o) => o.id);
    const [itemRows] = await db.query('SELECT * FROM order_items WHERE order_id IN (?)', [
      orderIds,
    ]);

    const orders = orderRows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      customer: {
        fullName: row.customer_name,
        email: row.customer_email,
        phone: row.customer_phone,
      },
      address: {
        street: row.street,
        city: row.city,
        state: row.state,
        postalCode: row.postal_code,
        country: row.country,
      },
      notes: row.notes,
      subtotal: Number(row.subtotal),
      shippingCost: Number(row.shipping_cost),
      total: Number(row.total),
      status: row.status,
      createdAt: row.created_at,
      items: itemRows
        .filter((item) => item.order_id === row.id)
        .map((item) => ({
          id: item.product_id,
          title: item.title,
          price: Number(item.price),
          quantity: item.quantity,
          thumbnail: item.thumbnail,
        })),
    }));

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new order from Checkout
app.post('/api/orders', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { userId = null, customer, address, notes = '', items, subtotal, shippingCost, total } =
      req.body;

    if (
      !customer?.fullName ||
      !customer?.email ||
      !customer?.phone ||
      !address?.street ||
      !address?.city ||
      !address?.state ||
      !address?.postalCode ||
      !address?.country ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({ message: 'Missing required order fields.' });
    }

    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO orders
        (id, user_id, customer_name, customer_email, customer_phone, street, city, state, postal_code, country, notes, subtotal, shipping_cost, total, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Processing')`,
      [
        orderId,
        userId || null,
        customer.fullName,
        customer.email,
        customer.phone,
        address.street,
        address.city,
        address.state,
        address.postalCode,
        address.country,
        notes,
        Number(subtotal),
        Number(shippingCost) || 0,
        Number(total),
      ]
    );

    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, title, price, quantity, thumbnail) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, String(item.id), item.title, Number(item.price), Number(item.quantity), item.thumbnail || '']
      );
    }

    await conn.commit();

    res.status(201).json({
      id: orderId,
      userId,
      customer,
      address,
      notes,
      items,
      subtotal: Number(subtotal),
      shippingCost: Number(shippingCost) || 0,
      total: Number(total),
      status: 'Processing',
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
});

// Update order status (Processing, Packed, Shipped, Delivered, Cancelled)
app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const [result] = await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    res.json({ id, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------------- PRODUCT CRUD ROUTES (MySQL products table) ---------------- */

function parseProductPayload(body) {
  const {
    title,
    description,
    price,
    discountPercentage = 0,
    category,
    brand = 'Generic',
    stock = 10,
    rating = 4.5,
    thumbnail,
  } = body || {};

  if (!String(title ?? '').trim() || !String(description ?? '').trim() || !String(category ?? '').trim() || !String(thumbnail ?? '').trim()) {
    return { error: 'Title, description, category, and thumbnail are required.' };
  }
  const numPrice = Number(price);
  if (!Number.isFinite(numPrice) || numPrice <= 0) {
    return { error: 'Price must be greater than 0.' };
  }

  return {
    data: {
      title: String(title).trim(),
      description: String(description).trim(),
      price: numPrice,
      discountPercentage: Number(discountPercentage) || 0,
      category: String(category).trim(),
      brand: String(brand || 'Generic').trim() || 'Generic',
      stock: Number(stock) || 0,
      rating: Number(rating) || 4.5,
      thumbnail: String(thumbnail).trim(),
    },
  };
}

app.get('/api/products', async (_req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, title, description, price, discount_percentage AS discountPercentage, category, brand, stock, rating, thumbnail FROM products ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const parsed = parseProductPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }
    const p = parsed.data;

    const [result] = await db.query(
      'INSERT INTO products (title, description, price, discount_percentage, category, brand, stock, rating, thumbnail) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [p.title, p.description, p.price, p.discountPercentage, p.category, p.brand, p.stock, p.rating, p.thumbnail]
    );

    res.status(201).json({
      id: result.insertId,
      ...p,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = parseProductPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }
    const p = parsed.data;

    const [result] = await db.query(
      'UPDATE products SET title = ?, description = ?, price = ?, discount_percentage = ?, category = ?, brand = ?, stock = ?, rating = ?, thumbnail = ? WHERE id = ?',
      [p.title, p.description, p.price, p.discountPercentage, p.category, p.brand, p.stock, p.rating, p.thumbnail, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({
      id: Number(id) || id,
      ...p,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`BuyBazaar API server running on http://localhost:${PORT}`);
});
