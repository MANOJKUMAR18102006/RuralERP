import { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Users,
  ClipboardList,
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { SupervisorDashboard } from './SupervisorDashboard';
import { InventoryDashboard } from './InventoryDashboard';
import { AccountantDashboard } from './AccountantDashboard';
import { ArtisanDashboardPage } from '../artisans/ArtisanDashboardPage';
import { StatCard } from '../../components/common/StatCard';
import { ChartCard } from '../../components/common/ChartCard';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import {
  dashboardStats,
  monthlyOrderTrends,
  productionOverview,
  orderStatusDistribution,
  recentOrders,
  recentProductionActivities,
  lowStockAlerts,
  upcomingDeadlines,
  artisanPerformance,
} from '../../data/dashboardData';

const ICON_MAP = {
  ShoppingBag,
  Users,
  ClipboardList,
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const { user } = useAuth();

  if (user?.role === 'ARTISAN') return <ArtisanDashboardPage />;
  if (user?.role === 'PRODUCTION_SUPERVISOR') return <SupervisorDashboard />;
  if (user?.role === 'INVENTORY_MANAGER') return <InventoryDashboard />;
  if (user?.role === 'ACCOUNTANT') return <AccountantDashboard />;

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const filteredOrders = useMemo(() => {
    return recentOrders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const query = orderSearch.toLowerCase();
      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.product.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [orderSearch, statusFilter]);

  const orderColumns = [
    { key: 'id', label: 'Order ID', cellClassName: 'font-medium text-forest-800' },
    { key: 'customer', label: 'Customer' },
    { key: 'product', label: 'Product' },
    { key: 'quantity', label: 'Qty' },
    { key: 'deadline', label: 'Deadline' },
    { key: 'amount', label: 'Amount', cellClassName: 'font-medium' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200/80 bg-white p-5 shadow-card sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-charcoal sm:text-2xl">
            {getGreeting()}, {user?.name || 'Cluster Admin'}
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Here is your daily manufacturing overview and cluster performance summary.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-charcoal-light">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-beige-100 px-3 py-1.5 text-forest-900">
            <MapPin className="h-3.5 w-3.5 text-forest-700" />
            {user?.clusterName || 'Kutch Handloom & Craft Cluster'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-charcoal-muted" />
            {formattedDate}
          </span>
        </div>
      </div>

      {/* 6 Statistic Cards */}
      <section aria-label="Key Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            trend={stat.trend}
            subtitle={stat.subtitle}
            icon={ICON_MAP[stat.iconName]}
          />
        ))}
      </section>

      {/* Charts Row */}
      <section aria-label="Analytics Charts" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Monthly Order Trends - Line Chart */}
        <ChartCard
          title="Monthly Order Trends"
          subtitle="Order volume over the last 6 months"
          className="lg:col-span-2"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyOrderTrends} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#27533e"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#27533e' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Order Status Distribution - Pie Chart */}
        <ChartCard title="Order Status Distribution" subtitle="Current active order breakdown">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusDistribution}
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {orderStatusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Share']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>

      {/* Production Overview Bar Chart + Low Stock Alerts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Production Overview"
          subtitle="Planned vs. completed units by craft department"
          className="lg:col-span-2"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productionOverview} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="unit" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="planned" name="Planned Units" fill="#cfb48e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed Units" fill="#27533e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Low Stock Alerts */}
        <ChartCard title="Low Stock Alerts" subtitle="Raw materials below minimum threshold">
          <div className="space-y-3">
            {lowStockAlerts.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 bg-beige-50/70 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-charcoal">{item.material}</p>
                  <p className="mt-0.5 text-xs text-charcoal-muted">
                    Available: <span className="font-semibold text-charcoal">{item.available}</span> / Min:{' '}
                    {item.threshold}
                  </p>
                </div>
                <StatusBadge status={item.severity} />
              </div>
            ))}
          </div>
        </ChartCard>
      </section>

      {/* Recent Orders Table */}
      <ChartCard
        title="Recent Orders"
        subtitle="Latest customer orders across the cluster"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <SearchBar
              value={orderSearch}
              onChange={setOrderSearch}
              placeholder="Filter orders..."
              className="w-48"
            />
            <FilterDropdown
              value={statusFilter}
              onChange={setStatusFilter}
              label="Order status filter"
              options={[
                { label: 'All Statuses', value: 'All' },
                { label: 'Completed', value: 'Completed' },
                { label: 'In Production', value: 'In Production' },
                { label: 'Quality Check', value: 'Quality Check' },
                { label: 'Pending', value: 'Pending' },
              ]}
            />
          </div>
        }
      >
        <DataTable columns={orderColumns} data={filteredOrders} emptyMessage="No matching orders found." />
      </ChartCard>

      {/* Bottom Grid: Production Activities, Upcoming Deadlines, Artisan Performance */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Production Activities */}
        <ChartCard title="Recent Production Activities" subtitle="Live updates from village units">
          <div className="space-y-3.5">
            {recentProductionActivities.map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-charcoal">{act.title}</p>
                  <p className="mt-0.5 text-xs text-charcoal-muted">
                    {act.unit} • {act.artisan}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-charcoal-muted">
                    <Clock className="h-3 w-3" />
                    {act.time}
                  </p>
                </div>
                <StatusBadge status={act.status} />
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Upcoming Deadlines */}
        <ChartCard title="Upcoming Deadlines" subtitle="Orders approaching delivery dates">
          <div className="space-y-4">
            {upcomingDeadlines.map((dl) => (
              <div key={dl.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-forest-800">{dl.orderId}</span>
                  <span className="font-medium text-amber-700">{dl.daysLeft}</span>
                </div>
                <p className="text-sm font-medium text-charcoal">{dl.title}</p>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-beige-200">
                    <div
                      className="h-full rounded-full bg-forest-700"
                      style={{ width: `${dl.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-charcoal-muted">{dl.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Artisan Performance Overview */}
        <ChartCard title="Artisan Performance Overview" subtitle="Top performing artisans this month">
          <div className="space-y-3">
            {artisanPerformance.map((art) => (
              <div
                key={art.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 bg-beige-50/50 p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-100 text-xs font-semibold text-forest-800">
                    {art.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-charcoal">{art.name}</p>
                    <p className="text-xs text-charcoal-muted">{art.craft}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800">
                    <Award className="h-3.5 w-3.5" />
                    {art.qualityScore}% QA
                  </p>
                  <p className="text-[11px] text-charcoal-muted">
                    {art.completedTasks} tasks • {art.attendance}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </section>
    </div>
  );
}
