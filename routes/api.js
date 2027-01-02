const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const PRODUCTS_FILE = path.join(__dirname, '../data/products.json');
const ORDERS_FILE = path.join(__dirname, '../data/orders.json');
const USERS_FILE = path.join(__dirname, '../data/users.json');
const MESSAGES_FILE = path.join(__dirname, '../data/messages.json');

// JSON file helpers
function readJson(filePath, defaultValue = []) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return defaultValue;
}

function writeJson(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
    return false;
  }
}

// Admin Auth Constants
const ADMIN_CREDENTIALS = {
  email: process.env.ADMIN_EMAIL || 'quasim@naaztechsolutions.in',
  password: process.env.ADMIN_PASSWORD || 'admin123'
};
const ADMIN_TOKEN = 'naaztech_admin_secret_token_2026';

// -------------------------------------------------------------
// ADMIN AUTH ENDPOINTS
// -------------------------------------------------------------

// POST /api/admin/login
router.post('/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  if (email.toLowerCase().trim() === ADMIN_CREDENTIALS.email.toLowerCase() && password === ADMIN_CREDENTIALS.password) {
    return res.json({
      success: true,
      message: 'Admin login successful',
      token: ADMIN_TOKEN,
      user: {
        name: 'Admin User',
        email: ADMIN_CREDENTIALS.email,
        role: 'Super Admin'
      }
    });
  } else {
    return res.status(401).json({ success: false, message: 'Invalid admin credentials. Access denied.' });
  }
});

// GET /api/admin/verify
router.get('/admin/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : req.query.token;

  if (token === ADMIN_TOKEN) {
    return res.json({ success: true, authenticated: true });
  }
  return res.status(401).json({ success: false, authenticated: false, message: 'Unauthorized access.' });
});

// -------------------------------------------------------------
// PRODUCTS ENDPOINTS
// -------------------------------------------------------------

// GET /api/products — with optional ?category=&search=&featured= filters
router.get('/products', (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const { category, search, featured } = req.query;
  let result = [...products];

  if (category && category !== 'all') {
    result = result.filter(p => p.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.tagline && p.tagline.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.tech && p.tech.some(t => t.toLowerCase().includes(q)))
    );
  }
  if (featured === 'true') {
    result = result.filter(p => p.featured);
  }

  res.json({ success: true, count: result.length, data: result });
});

// GET /api/products/:id — single product
router.get('/products/:id', (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  const related = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 3);
  res.json({ success: true, data: product, related });
});

// POST /api/products — create product
router.post('/products', (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const { name, category, tagline, description, rating, clients, price, tech, featured } = req.body;

  if (!name || !category || !tagline) {
    return res.status(400).json({ success: false, message: 'Name, category, and tagline are required.' });
  }

  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `prod-${Date.now()}`;
  
  const categoryLabels = {
    'ai-ml': 'AI / ML',
    'mobile-web': 'Mobile & Web',
    'saas': 'SaaS',
    'cloud-devops': 'Cloud & DevOps',
    'ecommerce': 'E-Commerce'
  };

  const newProduct = {
    id,
    name,
    tagline,
    category,
    categoryLabel: categoryLabels[category] || category,
    description: description || '',
    features: ['24/7 Premium Support', 'Cloud Integration', 'Real-time Analytics'],
    tech: Array.isArray(tech) ? tech : (tech ? tech.split(',').map(s => s.trim()) : ['Node.js', 'React']),
    pricing: [
      { tier: 'Starter', price: price || 'Custom Quote', features: ['Core features', 'Standard support'] },
      { tier: 'Enterprise', price: 'Custom Quote', features: ['All features', 'Dedicated SLA'] }
    ],
    rating: parseFloat(rating) || 4.8,
    clients: parseInt(clients, 10) || 10,
    image: 'ai',
    featured: Boolean(featured)
  };

  products.unshift(newProduct);
  writeJson(PRODUCTS_FILE, products);

  res.status(201).json({ success: true, message: 'Product created successfully', data: newProduct });
});

// PUT /api/products/:id — update product
router.put('/products/:id', (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const index = products.findIndex(p => p.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const existing = products[index];
  const { name, category, tagline, description, rating, clients, price, tech, featured } = req.body;

  const categoryLabels = {
    'ai-ml': 'AI / ML',
    'mobile-web': 'Mobile & Web',
    'saas': 'SaaS',
    'cloud-devops': 'Cloud & DevOps',
    'ecommerce': 'E-Commerce'
  };

  const updated = {
    ...existing,
    name: name || existing.name,
    category: category || existing.category,
    categoryLabel: categoryLabels[category] || existing.categoryLabel,
    tagline: tagline || existing.tagline,
    description: description !== undefined ? description : existing.description,
    rating: rating !== undefined ? parseFloat(rating) : existing.rating,
    clients: clients !== undefined ? parseInt(clients, 10) : existing.clients,
    featured: featured !== undefined ? Boolean(featured) : existing.featured,
    tech: Array.isArray(tech) ? tech : (tech ? tech.split(',').map(s => s.trim()) : existing.tech)
  };

  if (price && updated.pricing && updated.pricing.length > 0) {
    updated.pricing[0].price = price;
  }

  products[index] = updated;
  writeJson(PRODUCTS_FILE, products);

  res.json({ success: true, message: 'Product updated successfully', data: updated });
});

// DELETE /api/products/:id — delete product
router.delete('/products/:id', (req, res) => {
  let products = readJson(PRODUCTS_FILE, []);
  const initialCount = products.length;
  products = products.filter(p => p.id !== req.params.id);

  if (products.length === initialCount) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  writeJson(PRODUCTS_FILE, products);
  res.json({ success: true, message: 'Product deleted successfully' });
});

// -------------------------------------------------------------
// ORDERS ENDPOINTS
// -------------------------------------------------------------

// GET /api/orders — list orders
router.get('/orders', (req, res) => {
  const orders = readJson(ORDERS_FILE, []);
  const { status, search } = req.query;
  let result = [...orders];

  if (status && status !== 'all') {
    result = result.filter(o => o.status === status);
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(o =>
      o.id.toLowerCase().includes(q) ||
      o.clientName.toLowerCase().includes(q) ||
      o.clientEmail.toLowerCase().includes(q) ||
      o.productName.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: result.length, data: result });
});

// PUT /api/orders/:id — update order status
router.put('/orders/:id', (req, res) => {
  const orders = readJson(ORDERS_FILE, []);
  const order = orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const { status } = req.body;
  if (!['completed', 'pending', 'processing', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status' });
  }

  order.status = status;
  writeJson(ORDERS_FILE, orders);

  res.json({ success: true, message: `Order status updated to ${status}`, data: order });
});

// -------------------------------------------------------------
// USERS ENDPOINTS
// -------------------------------------------------------------

// GET /api/users — list users
router.get('/users', (req, res) => {
  const users = readJson(USERS_FILE, []);
  const { role, search } = req.query;
  let result = [...users];

  if (role && role !== 'all') {
    result = result.filter(u => u.plan.toLowerCase() === role.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.country.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: result.length, data: result });
});

// POST /api/users — invite user
router.post('/users', (req, res) => {
  const users = readJson(USERS_FILE, []);
  const { name, email, plan, country } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email are required' });
  }

  const newUser = {
    id: `USR-00${users.length + 1}`,
    name,
    email,
    plan: plan || 'starter',
    country: country || 'United States',
    joined: new Date().toISOString().split('T')[0],
    status: 'Pending'
  };

  users.unshift(newUser);
  writeJson(USERS_FILE, users);

  res.status(201).json({ success: true, message: 'User invited successfully', data: newUser });
});

// -------------------------------------------------------------
// MESSAGES ENDPOINTS
// -------------------------------------------------------------

// GET /api/messages — list contact messages
router.get('/messages', (req, res) => {
  const messages = readJson(MESSAGES_FILE, []);
  const { status, search } = req.query;
  let result = [...messages];

  if (status && status !== 'all') {
    result = result.filter(m => m.status === status);
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: result.length, data: result });
});

// POST /api/contact — contact form submission
router.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }

  const messages = readJson(MESSAGES_FILE, []);
  const now = new Date();
  const options = { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false };
  const istDateParts = new Intl.DateTimeFormat('en-CA', options).format(now).replace(', ', ' ');
  const dateStr = `${istDateParts} IST`;

  const newMsg = {
    id: `MSG-${Date.now().toString().slice(-4)}`,
    name,
    email,
    subject: subject || 'General Inquiry',
    message,
    date: dateStr,
    status: 'unread'
  };

  messages.unshift(newMsg);
  writeJson(MESSAGES_FILE, messages);

  res.json({ success: true, message: 'Thank you! Your message has been received. We will get back to you within 24 hours.' });
});

// PUT /api/messages/:id/read — toggle message read status
router.put('/messages/:id/read', (req, res) => {
  const messages = readJson(MESSAGES_FILE, []);
  const msg = messages.find(m => m.id === req.params.id);

  if (!msg) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  const { status } = req.body;
  msg.status = status || (msg.status === 'unread' ? 'read' : 'unread');
  writeJson(MESSAGES_FILE, messages);

  res.json({ success: true, message: 'Message updated', data: msg });
});

// POST /api/messages/mark-all-read
router.post('/messages/mark-all-read', (req, res) => {
  const messages = readJson(MESSAGES_FILE, []);
  messages.forEach(m => {
    if (m.status === 'unread') m.status = 'read';
  });
  writeJson(MESSAGES_FILE, messages);
  res.json({ success: true, message: 'All messages marked as read' });
});

// DELETE /api/messages/:id
router.delete('/messages/:id', (req, res) => {
  let messages = readJson(MESSAGES_FILE, []);
  const initialLength = messages.length;
  messages = messages.filter(m => m.id !== req.params.id);

  if (messages.length === initialLength) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  writeJson(MESSAGES_FILE, messages);
  res.json({ success: true, message: 'Message deleted' });
});

// -------------------------------------------------------------
// SYSTEM & DASHBOARD STATS
// -------------------------------------------------------------

router.get('/categories', (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const categories = [
    { id: 'all', label: 'All Products' },
    { id: 'ai-ml', label: 'AI / ML' },
    { id: 'mobile-web', label: 'Mobile & Web' },
    { id: 'saas', label: 'SaaS' },
    { id: 'cloud-devops', label: 'Cloud & DevOps' },
    { id: 'ecommerce', label: 'E-Commerce' }
  ];
  const counts = {};
  products.forEach(p => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  const result = categories.map(c => ({
    ...c,
    count: c.id === 'all' ? products.length : (counts[c.id] || 0)
  }));
  res.json({ success: true, data: result });
});

router.get('/stats', (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const orders = readJson(ORDERS_FILE, []);
  const users = readJson(USERS_FILE, []);
  const messages = readJson(MESSAGES_FILE, []);

  res.json({
    success: true,
    data: {
      products: products.length,
      orders: orders.length,
      clients: users.length,
      unreadMessages: messages.filter(m => m.status === 'unread').length,
      uptime: '99.9%'
    }
  });
});

module.exports = router;
