import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Factory, ShieldCheck, ClipboardList, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingState } from '../../components/common/LoadingState';

export function SupervisorDashboard() {
  const { user } = useAuth();
  const [tracking, setTracking] = useState({
    activePlans: 0,
    totalTasks: 0,
    completedTasks: 0,
    delayedTasks: 0,
    completionRate: 0,
  });
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trkRes, plnRes] = await Promise.all([
          api.get('/production/tracking'),
          api.get('/production/plans'),
        ]);
        setTracking(trkRes.data.tracking || {});
        setPlans((plnRes.data.plans || []).slice(0, 6));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingState message="Loading supervisor dashboard..." />;

  const planColumns = [
    { key: 'planNumber', label: 'Plan #', cellClassName: 'font-medium text-forest-800' },
    { key: 'product', label: 'Product', render: (r) => r.product?.name || '—' },
    {
      key: 'progress',
      label: 'Progress',
      render: (r) => `${r.completedQuantity} / ${r.requiredQuantity}`,
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200/80 bg-white p-5 shadow-card sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-charcoal sm:text-2xl">
            Production Supervisor Dashboard — {user?.name}
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Monitor active production plans, artisan tasks, and quality inspections.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/production"
            className="rounded-lg bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-800"
          >
            Manage Production
          </Link>
          <Link
            to="/quality"
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            Quality Control
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active Plans" value={tracking.activePlans} change="Live" trend="up" icon={Factory} />
        <StatCard title="Total Tasks" value={tracking.totalTasks} change={`${tracking.completionRate}% done`} trend="up" icon={ClipboardList} />
        <StatCard title="Delayed Tasks" value={tracking.delayedTasks} change="Attention" trend={tracking.delayedTasks > 0 ? 'alert' : 'up'} icon={AlertTriangle} />
        <StatCard title="Completed Tasks" value={tracking.completedTasks} change="Approved" trend="up" icon={ShieldCheck} />
      </div>

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <h2 className="mb-4 text-base font-semibold text-charcoal">Recent Production Plans</h2>
        <DataTable columns={planColumns} data={plans} emptyMessage="No production plans yet." />
      </div>
    </div>
  );
}
