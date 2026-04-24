// =====================================================
//  SmartMart – Application Logic (app.js)
// =====================================================

// ---- State ----
let billItems = [];
let selectedPayment = 'cash';
let currentStockFilter = 'all';

// =====================================================
//  NAVIGATION
// =====================================================
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  const titles = { dashboard:'Dashboard', billing:'Billing Counter', stock:'Stock Control',
                   products:'Product Catalogue', customers:'Customers', reports:'Reports & Analytics' };
  document.getElementById('page-title').textContent = titles[name] || name;
  const idx = ['dashboard','billing','stock','products','customers','reports'].indexOf(name);
  if (idx >= 0) document.querySelectorAll('.nav-item')[idx].classList.add('active');

  if (name === 'reports') initRevenueChart();
  if (name === 'billing') renderQuickProducts();
  if (name === 'customers') renderCustomers();
  if (name === 'products') renderProducts(DB.products);
  if (name === 'stock') renderStock(DB.products);
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// =====================================================
//  DASHBOARD
// =====================================================
function initDashboard() {
  renderRecentTransactions();
  renderStockAlerts();
  initSalesChart();
}

function renderRecentTransactions() {
  const tbody = document.getElementById('recentTransactions');
  tbody.innerHTML = `<thead><tr>
    <th>ID</th><th>Customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Time</th><th>Status</th>
  </tr></thead><tbody>` +
  DB.transactions.map(t => `<tr>
    <td><span style="color:var(--accent-blue);font-family:'Syne',sans-serif">${t.id}</span></td>
    <td>${t.customer}</td>
    <td><span style="color:var(--text-muted)">${t.items} items</span></td>
    <td><strong>${t.amount}</strong></td>
    <td><span class="status-badge status-ok">${t.payment}</span></td>
    <td style="color:var(--text-muted)">${t.time}</td>
    <td><span class="status-badge status-ok">${t.status}</span></td>
  </tr>`).join('') + '</tbody>';
}

function renderStockAlerts() {
  const low = DB.products.filter(p => p.stock < p.minStock);
  document.getElementById('stockAlerts').innerHTML = low.slice(0,6).map(p => `
    <div class="alert-item">
      <div>
        <div class="alert-name">${p.emoji} ${p.name}</div>
        <div class="alert-qty">Stock: ${p.stock} / Min: ${p.minStock}</div>
      </div>
      <span class="status-badge ${p.stock === 0 ? 'status-out' : 'status-low'}">
        ${p.stock === 0 ? 'Out' : 'Low'}
      </span>
    </div>`).join('');
}

function initSalesChart() {
  const ctx = document.getElementById('salesChart').getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: DB.weekDays,
      datasets: [{
        label: 'Sales (₹)',
        data: DB.weeklySales,
        backgroundColor: 'rgba(45,219,140,0.2)',
        borderColor: 'rgba(45,219,140,0.8)',
        borderWidth: 2,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color:'#8b8fa8' }, grid: { color:'rgba(42,45,56,0.5)' } },
        y: { ticks: { color:'#8b8fa8' }, grid: { color:'rgba(42,45,56,0.5)' } }
      }
    }
  });
}

function initRevenueChart() {
  const existing = Chart.getChart('revenueChart');
  if (existing) existing.destroy();
  const ctx = document.getElementById('revenueChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: DB.months,
      datasets: [{
        label: 'Revenue (₹)',
        data: DB.monthlyRevenue,
        borderColor: '#3d8ef0',
        backgroundColor: 'rgba(61,142,240,0.1)',
        fill: true, tension: 0.4, pointRadius: 4,
        pointBackgroundColor: '#3d8ef0',
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color:'#8b8fa8' }, grid: { color:'rgba(42,45,56,0.5)' } },
        y: { ticks: { color:'#8b8fa8' }, grid: { color:'rgba(42,45,56,0.5)' } }
      }
    }
  });
}

// =====================================================
//  BILLING
// =====================================================
function renderQuickProducts() {
  const container = document.getElementById('quickProducts');
  container.innerHTML = DB.products.slice(0,8).map(p => `
    <button class="quick-product-btn" onclick="addProductById('${p.id}')">
      ${p.emoji} ${p.name.split(' ').slice(0,2).join(' ')}
    </button>`).join('');
}

function searchProduct() {
  const query = document.getElementById('barcodeInput').value.trim().toLowerCase();
  if (!query) return;
  const suggestions = document.getElementById('productSuggestions');
  const found = DB.products.filter(p =>
    p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)
  );
  if (found.length === 0) {
    suggestions.style.display = 'none'; return;
  }
  suggestions.style.display = 'block';
  suggestions.innerHTML = found.map(p => `
    <div class="suggestion-item" onclick="addProductById('${p.id}')">
      <span>${p.emoji} ${p.name}</span>
      <span style="color:var(--accent-green)">₹${p.price}</span>
    </div>`).join('');
}

function addProductById(id) {
  const product = DB.products.find(p => p.id === id);
  if (!product || product.stock === 0) {
    showToast('Product out of stock!', 'error'); return;
  }
  document.getElementById('productSuggestions').style.display = 'none';
  document.getElementById('barcodeInput').value = '';
  const existing = billItems.find(i => i.id === id);
  if (existing) { existing.qty++; }
  else { billItems.push({ ...product, qty: 1 }); }
  renderBill();
}

function renderBill() {
  const tbody = document.getElementById('billBody');
  tbody.innerHTML = billItems.map((item, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${item.emoji} ${item.name}</td>
      <td>
        <div class="qty-ctrl">
          <button class="qty-btn" onclick="changeQty(${idx},-1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${idx},1)">+</button>
        </div>
      </td>
      <td>₹${item.price}</td>
      <td><strong>₹${(item.price * item.qty).toFixed(2)}</strong></td>
      <td><button style="background:none;border:none;color:var(--accent-red);cursor:pointer;font-size:16px" 
                  onclick="removeItem(${idx})">×</button></td>
    </tr>`).join('');
  updateTotals();
}

function changeQty(idx, delta) {
  billItems[idx].qty += delta;
  if (billItems[idx].qty <= 0) billItems.splice(idx, 1);
  renderBill();
}

function removeItem(idx) {
  billItems.splice(idx, 1);
  renderBill();
}

function updateTotals() {
  const subtotal = billItems.reduce((s, i) => s + i.price * i.qty, 0);
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const grand = subtotal + cgst + sgst;
  document.getElementById('subtotal').textContent  = '₹' + subtotal.toFixed(2);
  document.getElementById('cgst').textContent      = '₹' + cgst.toFixed(2);
  document.getElementById('sgst').textContent      = '₹' + sgst.toFixed(2);
  document.getElementById('grandtotal').textContent = '₹' + grand.toFixed(2);
}

function selectPayment(btn, mode) {
  selectedPayment = mode;
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function generateBill() {
  if (billItems.length === 0) { showToast('Add items to the bill first!', 'error'); return; }
  const subtotal = billItems.reduce((s, i) => s + i.price * i.qty, 0);
  const cgst = subtotal * 0.09;
  const grand = (subtotal + cgst * 2).toFixed(2);
  const billNo = 'INV-' + Date.now().toString().slice(-6);
  const custName = document.getElementById('custName').value || 'Walk-in Customer';

  const billHtml = `
    <div style="font-family:'DM Sans',sans-serif;padding:24px;max-width:400px;margin:0 auto">
      <div style="text-align:center;margin-bottom:16px">
        <div style="font-family:'Syne',sans-serif;font-size:22px;font-weight:800">🛒 SmartMart</div>
        <div style="font-size:12px;color:#666">Cloud-Powered Supermarket System</div>
        <div style="font-size:11px;color:#999;margin-top:4px">Bill No: ${billNo} | ${new Date().toLocaleString()}</div>
      </div>
      <div style="border-top:2px dashed #ddd;border-bottom:2px dashed #ddd;padding:12px 0;margin-bottom:12px">
        <div style="font-size:12px"><strong>Customer:</strong> ${custName}</div>
        <div style="font-size:12px"><strong>Payment:</strong> ${selectedPayment.toUpperCase()}</div>
      </div>
      <table style="width:100%;font-size:13px;border-collapse:collapse">
        <thead>
          <tr style="border-bottom:1px solid #ddd">
            <th style="text-align:left;padding:4px">Item</th>
            <th style="text-align:right;padding:4px">Qty</th>
            <th style="text-align:right;padding:4px">Rate</th>
            <th style="text-align:right;padding:4px">Amt</th>
          </tr>
        </thead>
        <tbody>
          ${billItems.map(i => `
            <tr>
              <td style="padding:4px">${i.name}</td>
              <td style="text-align:right;padding:4px">${i.qty}</td>
              <td style="text-align:right;padding:4px">₹${i.price}</td>
              <td style="text-align:right;padding:4px">₹${(i.price*i.qty).toFixed(2)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
      <div style="border-top:1px solid #ddd;margin-top:12px;padding-top:12px">
        <div style="display:flex;justify-content:space-between;font-size:13px"><span>Subtotal</span><span>₹${subtotal.toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:13px"><span>CGST 9%</span><span>₹${cgst.toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:13px"><span>SGST 9%</span><span>₹${cgst.toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:800;margin-top:8px"><span>TOTAL</span><span>₹${grand}</span></div>
      </div>
      <div style="text-align:center;margin-top:16px;font-size:11px;color:#999">
        Thank you for shopping at SmartMart!<br/>
        Powered by Microsoft Azure ☁️
      </div>
    </div>`;

  const printWin = window.open('', '_blank', 'width=480,height=640');
  printWin.document.write('<html><head><title>Bill</title></head><body>' + billHtml + '</body></html>');
  printWin.document.close();
  printWin.print();

  billItems = [];
  renderBill();
  showToast('Bill generated successfully! 🎉', 'success');
  DB.transactions.unshift({ id: billNo, customer: custName, items: billItems.length,
    amount: '₹' + grand, payment: selectedPayment, time: new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), status:'Paid' });
}

// =====================================================
//  STOCK CONTROL
// =====================================================
function renderStock(products) {
  const statusFn = p => {
    if (p.stock === 0)          return ['Out of Stock','status-out'];
    if (p.stock < p.minStock)   return ['Low Stock','status-low'];
    return ['In Stock','status-ok'];
  };
  document.getElementById('stockBody').innerHTML = products.map(p => {
    const [label, cls] = statusFn(p);
    return `<tr>
      <td>${p.emoji} ${p.name}</td>
      <td style="font-family:'Syne',sans-serif;color:var(--text-muted)">${p.sku}</td>
      <td>${p.category}</td>
      <td><strong style="font-size:15px">${p.stock}</strong></td>
      <td style="color:var(--text-muted)">${p.minStock}</td>
      <td><span class="status-badge ${cls}">${label}</span></td>
      <td>
        <button class="btn-sm" onclick="openRestockModal('${p.id}')">Restock</button>
      </td>
    </tr>`;
  }).join('');
}

function filterStock() {
  const q = document.getElementById('stockSearch').value.toLowerCase();
  const filtered = DB.products.filter(p =>
    p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
  );
  renderStock(filtered);
}

function filterByStatus(status, btn) {
  currentStockFilter = status;
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  let products = DB.products;
  if (status === 'ok')  products = DB.products.filter(p => p.stock >= p.minStock);
  if (status === 'low') products = DB.products.filter(p => p.stock > 0 && p.stock < p.minStock);
  if (status === 'out') products = DB.products.filter(p => p.stock === 0);
  renderStock(products);
}

function openRestockModal(id) {
  const p = DB.products.find(x => x.id === id);
  openModal(`
    <div class="modal-title">📦 Restock: ${p.emoji} ${p.name}</div>
    <div class="form-group">
      <label>Current Stock</label>
      <input type="number" value="${p.stock}" disabled style="opacity:0.5"/>
    </div>
    <div class="form-group">
      <label>Add Quantity</label>
      <input type="number" id="addQty" placeholder="Enter quantity to add..." min="1"/>
    </div>
    <div class="form-group">
      <label>Supplier Name</label>
      <input type="text" id="supplierName" placeholder="e.g. Reliance Retail Wholesale"/>
    </div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="confirmRestock('${id}')">Confirm Restock</button>
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

function confirmRestock(id) {
  const qty = parseInt(document.getElementById('addQty').value);
  if (!qty || qty <= 0) { showToast('Enter a valid quantity!', 'error'); return; }
  const p = DB.products.find(x => x.id === id);
  p.stock += qty;
  closeModal();
  renderStock(DB.products);
  renderStockAlerts();
  showToast(`${p.name} restocked by ${qty} units ✅`, 'success');
}

function openAddStockModal() {
  openModal(`
    <div class="modal-title">+ Receive New Stock</div>
    <div class="form-group">
      <label>Product</label>
      <select id="stockProductSel">
        ${DB.products.map(p => `<option value="${p.id}">${p.emoji} ${p.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label>Quantity Received</label>
      <input type="number" id="receiveQty" placeholder="Enter quantity..." min="1"/>
    </div>
    <div class="form-group">
      <label>Batch / Lot Number</label>
      <input type="text" id="batchNo" placeholder="e.g. LOT-2024-001"/>
    </div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="confirmReceiveStock()">Confirm Receipt</button>
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

function confirmReceiveStock() {
  const id  = document.getElementById('stockProductSel').value;
  const qty = parseInt(document.getElementById('receiveQty').value);
  if (!qty || qty <= 0) { showToast('Enter a valid quantity!', 'error'); return; }
  const p = DB.products.find(x => x.id === id);
  p.stock += qty;
  closeModal();
  renderStock(DB.products);
  showToast(`Stock received: ${p.name} +${qty} units`, 'success');
}

function exportStock() {
  const rows = ['Product,SKU,Category,Stock,MinStock,Status',
    ...DB.products.map(p => {
      const status = p.stock === 0 ? 'Out of Stock' : p.stock < p.minStock ? 'Low Stock' : 'In Stock';
      return `"${p.name}",${p.sku},${p.category},${p.stock},${p.minStock},${status}`;
    })].join('\n');
  const blob = new Blob([rows], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'stock_report.csv';
  a.click();
  showToast('Stock report exported! 📊', 'success');
}

// =====================================================
//  PRODUCTS
// =====================================================
function renderProducts(products) {
  document.getElementById('productsGrid').innerHTML = products.map(p => `
    <div class="product-card" onclick="viewProduct('${p.id}')">
      <div class="product-card-emoji">${p.emoji}</div>
      <div class="product-card-name">${p.name}</div>
      <div class="product-card-sku">${p.sku}</div>
      <div class="product-card-price">₹${p.price}</div>
      <div class="product-card-cat">${p.category}</div>
    </div>`).join('');
}

function filterProducts() {
  const q = document.getElementById('productSearch').value.toLowerCase();
  renderProducts(DB.products.filter(p =>
    p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  ));
}

function viewProduct(id) {
  const p = DB.products.find(x => x.id === id);
  openModal(`
    <div class="modal-title">${p.emoji} ${p.name}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>SKU</label><input value="${p.sku}" readonly/></div>
      <div class="form-group"><label>Category</label><input value="${p.category}" readonly/></div>
      <div class="form-group"><label>Price (₹)</label><input type="number" id="editPrice" value="${p.price}"/></div>
      <div class="form-group"><label>Min Stock</label><input type="number" id="editMinStock" value="${p.minStock}"/></div>
    </div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="saveProduct('${id}')">Save Changes</button>
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

function saveProduct(id) {
  const p = DB.products.find(x => x.id === id);
  p.price    = parseInt(document.getElementById('editPrice').value);
  p.minStock = parseInt(document.getElementById('editMinStock').value);
  closeModal();
  renderProducts(DB.products);
  showToast('Product updated ✅', 'success');
}

function openAddProductModal() {
  const cats = ['Grains','Oil','Pulses','Dairy','Bakery','Snacks','Beverages','Hygiene','Noodles'];
  openModal(`
    <div class="modal-title">+ Add New Product</div>
    <div class="form-group"><label>Product Name</label><input id="newName" placeholder="e.g. Amul Cheese"/></div>
    <div class="form-group"><label>SKU</label><input id="newSku" placeholder="e.g. DY-016"/></div>
    <div class="form-group"><label>Category</label>
      <select id="newCat">${cats.map(c=>`<option>${c}</option>`).join('')}</select></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>Price (₹)</label><input type="number" id="newPrice" placeholder="0"/></div>
      <div class="form-group"><label>Initial Stock</label><input type="number" id="newStock" placeholder="0"/></div>
    </div>
    <div class="form-group"><label>Min Stock Level</label><input type="number" id="newMinStock" placeholder="10"/></div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="addProduct()">Add Product</button>
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

function addProduct() {
  const name = document.getElementById('newName').value;
  if (!name) { showToast('Product name required!', 'error'); return; }
  const emojis = ['🛍️','📦','🏷️','🎁','🥫'];
  DB.products.push({
    id: 'P' + String(DB.products.length + 1).padStart(3,'0'),
    name, sku: document.getElementById('newSku').value,
    category: document.getElementById('newCat').value,
    price: parseInt(document.getElementById('newPrice').value) || 0,
    stock: parseInt(document.getElementById('newStock').value) || 0,
    minStock: parseInt(document.getElementById('newMinStock').value) || 10,
    emoji: emojis[Math.floor(Math.random() * emojis.length)]
  });
  closeModal();
  renderProducts(DB.products);
  showToast('Product added successfully! 🎉', 'success');
}

// =====================================================
//  CUSTOMERS
// =====================================================
function renderCustomers() {
  document.getElementById('customersBody').innerHTML = DB.customers.map(c => `<tr>
    <td><strong>${c.name}</strong></td>
    <td>${c.phone}</td>
    <td style="color:var(--text-muted)">${c.email}</td>
    <td><strong>${c.total}</strong></td>
    <td><span style="color:var(--accent-yellow)">🏅 ${c.points} pts</span></td>
    <td style="color:var(--text-muted)">${c.lastVisit}</td>
  </tr>`).join('');
}

function openAddCustomerModal() {
  openModal(`
    <div class="modal-title">👥 Add Customer</div>
    <div class="form-group"><label>Full Name</label><input id="cName" placeholder="e.g. Ravi Shankar"/></div>
    <div class="form-group"><label>Phone</label><input id="cPhone" placeholder="+91 XXXXXXXXXX"/></div>
    <div class="form-group"><label>Email</label><input id="cEmail" placeholder="email@example.com"/></div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="addCustomer()">Add Customer</button>
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

function addCustomer() {
  const name = document.getElementById('cName').value;
  if (!name) { showToast('Customer name required!', 'error'); return; }
  DB.customers.push({
    id: 'C' + String(DB.customers.length + 1).padStart(3,'0'),
    name, phone: document.getElementById('cPhone').value,
    email: document.getElementById('cEmail').value,
    total: '₹0', points: 0, lastVisit: 'Just now'
  });
  closeModal();
  renderCustomers();
  showToast('Customer added! 👥', 'success');
}

// =====================================================
//  REPORTS
// =====================================================
function openReport(type) {
  const titles = { sales:'📊 Sales Report', stock:'📦 Stock Movement', tax:'🧾 GST Tax Report', customer:'👥 Customer Analytics' };
  openModal(`
    <div class="modal-title">${titles[type]}</div>
    <div style="color:var(--text-secondary);font-size:14px;margin-bottom:16px">
      Select date range to generate the report.
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>From Date</label><input type="date"/></div>
      <div class="form-group"><label>To Date</label><input type="date"/></div>
    </div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="downloadReport('${type}')">📥 Download Report</button>
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    </div>`);
}

function downloadReport(type) {
  closeModal();
  showToast(`${type.charAt(0).toUpperCase()+type.slice(1)} report downloaded! 📥`, 'success');
}

// =====================================================
//  MODAL HELPERS
// =====================================================
function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modal').classList.add('open');
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('modal'))
    document.getElementById('modal').classList.remove('open');
}

// =====================================================
//  TOAST NOTIFICATION
// =====================================================
function showToast(msg, type = 'success') {
  const toast = document.createElement('div');
  toast.textContent = msg;
  toast.style.cssText = `
    position:fixed;bottom:24px;right:24px;z-index:999;
    background:${type === 'success' ? 'var(--accent-green)' : 'var(--accent-red)'};
    color:${type === 'success' ? '#0a1a12' : '#fff'};
    padding:12px 22px;border-radius:8px;
    font-weight:600;font-size:14px;
    box-shadow:0 4px 20px rgba(0,0,0,0.4);
    animation:slideUp 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// =====================================================
//  INIT
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
  initDashboard();

  // Global search
  document.getElementById('global-search').addEventListener('input', function() {
    const q = this.value.toLowerCase();
    if (q.length > 2) {
      showPage('products');
      document.getElementById('productSearch').value = q;
      filterProducts();
    }
  });

  // Barcode input: search on Enter
  document.getElementById('barcodeInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') searchProduct();
  });
});
