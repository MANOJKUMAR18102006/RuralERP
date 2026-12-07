export const dashboardStats = [
  {
    id: 'total-orders',
    title: 'Total Orders',
    value: '1,284',
    change: '+12.4%',
    trend: 'up',
    subtitle: 'vs last month',
    iconName: 'ShoppingBag',
  },
  {
    id: 'active-artisans',
    title: 'Active Artisans',
    value: '148',
    change: '+4.2%',
    trend: 'up',
    subtitle: 'across 6 village units',
    iconName: 'Users',
  },
  {
    id: 'pending-tasks',
    title: 'Pending Production Tasks',
    value: '37',
    change: '-8.1%',
    trend: 'down',
    subtitle: 'due this week',
    iconName: 'ClipboardList',
  },
  {
    id: 'low-stock',
    title: 'Low Stock Materials',
    value: '6',
    change: '+2',
    trend: 'alert',
    subtitle: 'requires reorder',
    iconName: 'AlertTriangle',
  },
  {
    id: 'monthly-revenue',
    title: 'Monthly Revenue',
    value: '₹4,82,500',
    change: '+15.8%',
    trend: 'up',
    subtitle: 'vs last month',
    iconName: 'IndianRupee',
  },
  {
    id: 'completion-rate',
    title: 'Production Completion Rate',
    value: '94.2%',
    change: '+2.6%',
    trend: 'up',
    subtitle: 'on-time delivery',
    iconName: 'CheckCircle2',
  },
];

export const monthlyOrderTrends = [
  { month: 'Jul', orders: 145, revenue: 310000 },
  { month: 'Aug', orders: 162, revenue: 345000 },
  { month: 'Sep', orders: 178, revenue: 372000 },
  { month: 'Oct', orders: 210, revenue: 438000 },
  { month: 'Nov', orders: 234, revenue: 465000 },
  { month: 'Dec', orders: 256, revenue: 482500 },
];

export const productionOverview = [
  { unit: 'Handloom', planned: 420, completed: 398 },
  { unit: 'Block Print', planned: 310, completed: 295 },
  { unit: 'Bamboo Craft', planned: 240, completed: 218 },
  { unit: 'Pottery', planned: 190, completed: 174 },
  { unit: 'Natural Dye', planned: 160, completed: 152 },
];

export const orderStatusDistribution = [
  { name: 'Completed', value: 64, color: '#27533e' },
  { name: 'In Production', value: 21, color: '#458363' },
  { name: 'Quality Check', value: 9, color: '#cfb48e' },
  { name: 'Pending', value: 6, color: '#9ca3af' },
];

export const recentOrders = [
  {
    id: 'ORD-2026-1042',
    customer: 'FabIndia Craft Collective',
    product: 'Organic Cotton Handloom Shawl',
    quantity: '120 pcs',
    deadline: '12 Dec 2026',
    amount: '₹96,000',
    status: 'In Production',
  },
  {
    id: 'ORD-2026-1041',
    customer: 'Jaypore Heritage Retail',
    product: 'Indigo Block-Printed Stole',
    quantity: '200 pcs',
    deadline: '14 Dec 2026',
    amount: '₹1,10,000',
    status: 'Quality Check',
  },
  {
    id: 'ORD-2026-1040',
    customer: 'Aavaran Boutique Udaipur',
    product: 'Bamboo Woven Storage Basket',
    quantity: '85 pcs',
    deadline: '10 Dec 2026',
    amount: '₹42,500',
    status: 'Completed',
  },
  {
    id: 'ORD-2026-1039',
    customer: 'Good Earth Studio',
    product: 'Terracotta Glazed Tea Set',
    quantity: '60 sets',
    deadline: '18 Dec 2026',
    amount: '₹54,000',
    status: 'Pending',
  },
  {
    id: 'ORD-2026-1038',
    customer: 'Tribes India Emporium',
    product: 'Madder-Dyed Silk Dupatta',
    quantity: '95 pcs',
    deadline: '09 Dec 2026',
    amount: '₹85,500',
    status: 'Completed',
  },
];

export const recentProductionActivities = [
  {
    id: 'ACT-01',
    title: 'Batch #B-412 Weaving Completed',
    unit: 'Unit A — Bhujodi Looms',
    artisan: 'Meena Ben & 4 artisans',
    time: '25 mins ago',
    status: 'Completed',
  },
  {
    id: 'ACT-02',
    title: 'Quality Inspection Passed (98% yield)',
    unit: 'Unit B — Ajrakh Block Print',
    artisan: 'Iqbal Khatri',
    time: '1 hour ago',
    status: 'Approved',
  },
  {
    id: 'ACT-03',
    title: 'Natural Indigo Vat Prepared',
    unit: 'Unit E — Dyeing House',
    artisan: 'Ramesh Solanki',
    time: '3 hours ago',
    status: 'In Progress',
  },
  {
    id: 'ACT-04',
    title: 'Bamboo Splitting & Seasoning',
    unit: 'Unit C — Bamboo Craft',
    artisan: 'Lakshmi Devi',
    time: '5 hours ago',
    status: 'In Progress',
  },
];

export const lowStockAlerts = [
  {
    id: 'MAT-101',
    material: 'Organic Kala Cotton Yarn (40s)',
    available: '18 kg',
    threshold: '50 kg',
    severity: 'Critical',
  },
  {
    id: 'MAT-104',
    material: 'Natural Indigo Cake',
    available: '4.5 kg',
    threshold: '12 kg',
    severity: 'Critical',
  },
  {
    id: 'MAT-109',
    material: 'Seasoned Assam Bamboo Strips',
    available: '32 bundles',
    threshold: '60 bundles',
    severity: 'Low',
  },
  {
    id: 'MAT-115',
    material: 'Alum Mordant Powder',
    available: '9 kg',
    threshold: '20 kg',
    severity: 'Low',
  },
];

export const upcomingDeadlines = [
  {
    id: 'DL-01',
    orderId: 'ORD-2026-1042',
    title: 'Organic Cotton Handloom Shawl (120 pcs)',
    dueDate: '12 Dec 2026',
    daysLeft: '5 days left',
    progress: 78,
  },
  {
    id: 'DL-02',
    orderId: 'ORD-2026-1041',
    title: 'Indigo Block-Printed Stole (200 pcs)',
    dueDate: '14 Dec 2026',
    daysLeft: '7 days left',
    progress: 90,
  },
  {
    id: 'DL-03',
    orderId: 'ORD-2026-1039',
    title: 'Terracotta Glazed Tea Set (60 sets)',
    dueDate: '18 Dec 2026',
    daysLeft: '11 days left',
    progress: 35,
  },
];

export const artisanPerformance = [
  {
    id: 'ART-01',
    name: 'Meena Ben',
    craft: 'Handloom Weaving',
    completedTasks: 42,
    qualityScore: 98,
    attendance: '96%',
  },
  {
    id: 'ART-02',
    name: 'Iqbal Khatri',
    craft: 'Ajrakh Block Printing',
    completedTasks: 38,
    qualityScore: 97,
    attendance: '94%',
  },
  {
    id: 'ART-03',
    name: 'Lakshmi Devi',
    craft: 'Bamboo Basketry',
    completedTasks: 35,
    qualityScore: 95,
    attendance: '98%',
  },
  {
    id: 'ART-04',
    name: 'Ramesh Solanki',
    craft: 'Natural Dyeing',
    completedTasks: 31,
    qualityScore: 96,
    attendance: '92%',
  },
];

export const notificationsList = [
  {
    id: 'NOTIF-1',
    title: 'Low Stock Alert',
    message: 'Organic Kala Cotton Yarn dropped below 20 kg.',
    time: '10m ago',
    unread: true,
  },
  {
    id: 'NOTIF-2',
    title: 'Order Completed',
    message: 'ORD-2026-1040 for Aavaran Boutique is ready for dispatch.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'NOTIF-3',
    title: 'Quality Check Passed',
    message: 'Batch #B-412 passed inspection with 98% yield.',
    time: '3h ago',
    unread: false,
  },
];
