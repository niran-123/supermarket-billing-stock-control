// =====================================================
//  SmartMart – Backend API Server (Node.js/Express)
//  Azure App Service compatible
// =====================================================

const express    = require('express');
const cors       = require('cors');
const bodyParser = require('body-parser');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ---- Middleware ----
app.use(cors());
app.use(bodyParser.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// =====================================================
//  IN-MEMORY DATA STORE
//  In Production: Replace with Azure Cosmos DB / SQL
// =====================================================
let products = [
  { id:'P001', name:'Basmati Rice (5kg)',     sku:'GR-001', category:'Grains',    price:320, stock:145, minStock:30 },
  { id:'P002', name:'Sunflower Oil (1L)',     sku:'OL-002', category:'Oil',       price:135, stock:8,   minStock:20 },
  { id:'P003', name:'Toor Dal (1kg)',         sku:'PL-003', category:'Pulses',    price:120, stock:60,  minStock:25 },
  { id:'P004', name:'Whole Wheat Bread',      sku:'BK-004', category:'Bakery',    price:45,  stock:0,   minStock:15 },
  { id:'P005', name:'Full Cream Milk (1L)',   sku:'DY-005', category:'Dairy',     price:60,  stock:32,  minStock:40 },
];

let customers = [
  { id:'C001', name:'Ramesh Kumar', phone:'9876543210', email:'ramesh@mail.com', totalPurchases:18420, loyaltyPoints:1842, lastVisit:'2024-12-15' },
  { id:'C002', name:'Priya Sharma', phone:'9876543211', email:'priya@mail.com',  totalPurchases:42100, loyaltyPoints:4210, lastVisit:'2024-12-14' },
];

let transactions = [];
let transactionCounter = 1;

// =====================================================
//  ROUTES – PRODUCTS
// =====================================================

// GET all products
app.get('/api/products', (req, res) => {
  const { category, search } = req.query;
  let result = [...products];
  if (category) result = result.filter(p => p.category === category);
  if (search)   result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  res.json({ success: true, data: result, count: result.length });
});

// GET product by ID
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

// POST – create product
app.post('/api/products', (req, res) => {
  const { name, sku, category, price, stock, minStock } = req.body;
  if (!name || !sku || !price) return res.status(400).json({ success:false, message:'Missing required fields' });
  const newProduct = {
    id: 'P' + String(products.length + 1).padStart(3, '0'),
    name, sku, category, price: parseFloat(price),
    stock: parseInt(stock) || 0, minStock: parseInt(minStock) || 10
  };
  products.push(newProduct);
  res.status(201).json({ success: true, data: newProduct });
});

// PUT – update product
app.put('/api/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });
  products[idx] = { ...products[idx], ...req.body, id: req.params.id };
  res.json({ success: true, data: products[idx] });
});

// PATCH – update stock only
app.patch('/api/products/:id/stock', (req, res) => {
  const { adjustment, type } = req.body; // type: 'add' | 'set'
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  if (type === 'set') product.stock = parseInt(adjustment);
  else product.stock = Math.max(0, product.stock + parseInt(adjustment));
  res.json({ success: true, data: product });
});

// =====================================================
//  ROUTES – BILLING / TRANSACTIONS
// =====================================================

// POST – create bill
app.post('/api/bills', (req, res) => {
  const { customerName, customerPhone, items, paymentMode } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ success: false, message: 'Bill must have items' });

  let subtotal = 0;
  const processedItems = [];

  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    if (!product) return res.status(400).json({ success: false, message: `Product ${item.productId} not found` });
    if (product.stock < item.qty) return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
    const lineTotal = product.price * item.qty;
    subtotal += lineTotal;
    processedItems.push({ productId: product.id, name: product.name, qty: item.qty, unitPrice: product.price, lineTotal });
    // Deduct stock
    product.stock -= item.qty;
  }

  const cgst   = subtotal * 0.09;
  const sgst   = subtotal * 0.09;
  const grand  = subtotal + cgst + sgst;
  const bill = {
    id: 'INV-' + String(transactionCounter++).padStart(6, '0'),
    date: new Date().toISOString(),
    customerName: customerName || 'Walk-in Customer',
    customerPhone: customerPhone || '',
    items: processedItems,
    subtotal, cgst, sgst,
    grandTotal: parseFloat(grand.toFixed(2)),
    paymentMode: paymentMode || 'cash',
    status: 'paid'
  };

  transactions.push(bill);
  res.status(201).json({ success: true, data: bill });
});

// GET all transactions
app.get('/api/bills', (req, res) => {
  const { date, customerId } = req.query;
  let result = [...transactions];
  if (date) result = result.filter(t => t.date.startsWith(date));
  res.json({ success: true, data: result.reverse(), count: result.length });
});

// GET single bill
app.get('/api/bills/:id', (req, res) => {
  const bill = transactions.find(t => t.id === req.params.id);
  if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
  res.json({ success: true, data: bill });
});

// =====================================================
//  ROUTES – CUSTOMERS
// =====================================================

app.get('/api/customers', (req, res) => {
  res.json({ success: true, data: customers });
});

app.post('/api/customers', (req, res) => {
  const { name, phone, email } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Name required' });
  const customer = {
    id: 'C' + String(customers.length + 1).padStart(3, '0'),
    name, phone, email,
    totalPurchases: 0, loyaltyPoints: 0,
    lastVisit: new Date().toISOString().split('T')[0]
  };
  customers.push(customer);
  res.status(201).json({ success: true, data: customer });
});

// =====================================================
//  ROUTES – DASHBOARD / REPORTS
// =====================================================

app.get('/api/dashboard/summary', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const todayTxns = transactions.filter(t => t.date.startsWith(today));
  const revenue = todayTxns.reduce((s, t) => s + t.grandTotal, 0);
  const lowStockCount = products.filter(p => p.stock < p.minStock).length;
  res.json({
    success: true,
    data: {
      todayRevenue: revenue.toFixed(2),
      billsToday: todayTxns.length,
      totalProducts: products.length,
      lowStockAlerts: lowStockCount,
      totalCustomers: customers.length,
    }
  });
});

app.get('/api/reports/gst', (req, res) => {
  const { from, to } = req.query;
  let txns = [...transactions];
  if (from) txns = txns.filter(t => t.date >= from);
  if (to)   txns = txns.filter(t => t.date <= to);
  const totalCGST  = txns.reduce((s, t) => s + t.cgst, 0).toFixed(2);
  const totalSGST  = txns.reduce((s, t) => s + t.sgst, 0).toFixed(2);
  const totalSales = txns.reduce((s, t) => s + t.grandTotal, 0).toFixed(2);
  res.json({ success: true, data: { totalSales, totalCGST, totalSGST, transactionCount: txns.length } });
});

// =====================================================
//  HEALTH CHECK (Azure App Service probe)
// =====================================================
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString(), service: 'SmartMart API' });
});

// Catch-all: serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`SmartMart server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
