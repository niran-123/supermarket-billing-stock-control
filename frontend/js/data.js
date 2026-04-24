// =====================================================
//  SmartMart – Mock Data (replaces Azure API calls)
//  In production: replace with fetch() to Azure backend
// =====================================================

const DB = {
  products: [
    { id:'P001', name:'Basmati Rice (5kg)',     sku:'GR-001', category:'Grains',    price:320, emoji:'🌾', stock:145, minStock:30 },
    { id:'P002', name:'Sunflower Oil (1L)',     sku:'OL-002', category:'Oil',       price:135, emoji:'🫙', stock:8,   minStock:20 },
    { id:'P003', name:'Toor Dal (1kg)',         sku:'PL-003', category:'Pulses',    price:120, emoji:'🫘', stock:60,  minStock:25 },
    { id:'P004', name:'Whole Wheat Bread',      sku:'BK-004', category:'Bakery',    price:45,  emoji:'🍞', stock:0,   minStock:15 },
    { id:'P005', name:'Full Cream Milk (1L)',   sku:'DY-005', category:'Dairy',     price:60,  emoji:'🥛', stock:32,  minStock:40 },
    { id:'P006', name:'Amul Butter (500g)',     sku:'DY-006', category:'Dairy',     price:240, emoji:'🧈', stock:14,  minStock:20 },
    { id:'P007', name:'Lay\'s Chips (200g)',    sku:'SN-007', category:'Snacks',    price:30,  emoji:'🥔', stock:200, minStock:50 },
    { id:'P008', name:'Parle-G Biscuits',       sku:'SN-008', category:'Snacks',    price:10,  emoji:'🍪', stock:350, minStock:100 },
    { id:'P009', name:'Haldiram Bhujia (400g)', sku:'SN-009', category:'Snacks',    price:120, emoji:'🌿', stock:5,   minStock:20 },
    { id:'P010', name:'Maggi Noodles 2-min',    sku:'NF-010', category:'Noodles',   price:14,  emoji:'🍜', stock:180, minStock:60 },
    { id:'P011', name:'Colgate Toothpaste',     sku:'HG-011', category:'Hygiene',   price:65,  emoji:'🪥', stock:75,  minStock:30 },
    { id:'P012', name:'Dettol Soap (75g)',      sku:'HG-012', category:'Hygiene',   price:30,  emoji:'🧼', stock:120, minStock:40 },
    { id:'P013', name:'Britannia Cheese Slices',sku:'DY-013', category:'Dairy',     price:180, emoji:'🧀', stock:3,   minStock:15 },
    { id:'P014', name:'Coca-Cola (1.5L)',       sku:'BV-014', category:'Beverages', price:80,  emoji:'🥤', stock:90,  minStock:30 },
    { id:'P015', name:'Tata Tea Premium (500g)',sku:'BV-015', category:'Beverages', price:220, emoji:'🍵', stock:55,  minStock:20 },
  ],

  customers: [
    { id:'C001', name:'Ramesh Kumar',   phone:'9876543210', email:'ramesh@mail.com',  total:'₹18,420', points:1842, lastVisit:'Today' },
    { id:'C002', name:'Priya Sharma',   phone:'9876543211', email:'priya@mail.com',   total:'₹42,100', points:4210, lastVisit:'Yesterday' },
    { id:'C003', name:'Arjun Patel',    phone:'9876543212', email:'arjun@mail.com',   total:'₹8,300',  points:830,  lastVisit:'3 days ago' },
    { id:'C004', name:'Meena Nair',     phone:'9876543213', email:'meena@mail.com',   total:'₹31,750', points:3175, lastVisit:'Today' },
    { id:'C005', name:'Sundar Raj',     phone:'9876543214', email:'sundar@mail.com',  total:'₹5,200',  points:520,  lastVisit:'1 week ago' },
    { id:'C006', name:'Divya Lakshmi',  phone:'9876543215', email:'divya@mail.com',   total:'₹22,840', points:2284, lastVisit:'2 days ago' },
    { id:'C007', name:'Karthik Subbu',  phone:'9876543216', email:'karthik@mail.com', total:'₹67,200', points:6720, lastVisit:'Today' },
  ],

  transactions: [
    { id:'TXN-001', customer:'Ramesh Kumar',  items:5, amount:'₹1,240', payment:'UPI',  time:'10:32 AM', status:'Paid' },
    { id:'TXN-002', customer:'Walk-in',       items:2, amount:'₹90',    payment:'Cash', time:'10:48 AM', status:'Paid' },
    { id:'TXN-003', customer:'Priya Sharma',  items:8, amount:'₹3,450', payment:'Card', time:'11:05 AM', status:'Paid' },
    { id:'TXN-004', customer:'Walk-in',       items:3, amount:'₹165',   payment:'Cash', time:'11:21 AM', status:'Paid' },
    { id:'TXN-005', customer:'Meena Nair',    items:11,amount:'₹2,870', payment:'UPI',  time:'11:44 AM', status:'Paid' },
  ],

  weeklySales: [28400, 31200, 24800, 38900, 42100, 36500, 48200],
  monthlyRevenue: [320000,280000,410000,390000,450000,510000,430000,470000,520000,490000,560000,620000],
  weekDays: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
};
