import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Wallet, TrendingDown, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import { LoadingState } from '../../components/common/LoadingState';

export function AccountantDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState({
    cashReceived: 0,
    outstandingCustomerPayments: 0,
    totalExpenses: 0,
    pendingWages: 0,
    netOperatingBalance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/finance/dashboard');
        setDashboard(res.data.dashboard || {});
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingState message="Loading accountant dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200/80 bg-white p-5 shadow-card sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-charcoal sm:text-2xl">
            Accountant Dashboard — {user?.name}
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Track cash received, outstanding receivables, artisan wages, and expenses.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/finance"
            className="rounded-lg bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-800"
          >
            Open Finance
          </Link>
          <Link
            to="/reports"
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            Financial Reports
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Cash Received"
          value={`₹${Number(dashboard.cashReceived || 0).toLocaleString('en-IN')}`}
          change="Paid orders"
          trend="up"
          icon={IndianRupee}
        />
        <StatCard
          title="Outstanding Receivables"
          value={`₹${Number(dashboard.outstandingCustomerPayments || 0).toLocaleString('en-IN')}`}
          change="Unpaid"
          trend="alert"
          icon={AlertCircle}
        />
        <StatCard
          title="Pending Artisan Wages"
          value={`₹${Number(dashboard.pendingWages || 0).toLocaleString('en-IN')}`}
          change="Due"
          trend="alert"
          icon={Wallet}
        />
        <StatCard
          title="Total Expenses"
          value={`₹${Number(dashboard.totalExpenses || 0).toLocaleString('en-IN')}`}
          change="Recorded"
          trend="down"
          icon={TrendingDown}
        />
      </div>
    </div>
  );
}
