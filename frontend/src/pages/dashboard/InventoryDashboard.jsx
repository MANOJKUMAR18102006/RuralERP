import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, AlertTriangle, Truck, IndianRupee } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingState } from '../../components/common/LoadingState';

export function InventoryDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ totalMaterials: 0, lowStockCount: 0, totalValuation: 0 });
  const [lowStockMaterials, setLowStockMaterials] = useState([]);
  const [poCount, setPoCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [invRes, poRes] = await Promise.all([
          api.get('/inventory'),
          api.get('/procurement/purchase-orders'),
        ]);
        const mats = invRes.data.materials || [];
        setSummary(invRes.data.summary || {});
        setLowStockMaterials(mats.filter((m) => m.availableQuantity <= m.minimumStockLevel));
        setPoCount((poRes.data.purchaseOrders || []).filter((p) => p.status !== 'RECEIVED').length);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingState message="Loading inventory dashboard..." />;

  const columns = [
    { key: 'materialCode', label: 'Code', cellClassName: 'font-medium text-forest-800' },
    { key: 'materialName', label: 'Material' },
    {
      key: 'availableQuantity',
      label: 'Available',
      render: (r) => `${r.availableQuantity} ${r.unit}`,
    },
    {
      key: 'minimumStockLevel',
      label: 'Min Level',
      render: (r) => `${r.minimumStockLevel} ${r.unit}`,
    },
    { key: 'status', label: 'Status', render: () => <StatusBadge status="Critical" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200/80 bg-white p-5 shadow-card sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-charcoal sm:text-2xl">
            Inventory & Procurement Dashboard — {user?.name}
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Monitor raw material stock levels, low-stock alerts, and pending purchase orders.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/inventory"
            className="rounded-lg bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-800"
          >
            Open Inventory
          </Link>
          <Link
            to="/procurement"
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            Procurement
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Materials" value={summary.totalMaterials} change="Tracked" trend="up" icon={Boxes} />
        <StatCard title="Low Stock Alerts" value={summary.lowStockCount} change="Reorder" trend={summary.lowStockCount > 0 ? 'alert' : 'up'} icon={AlertTriangle} />
        <StatCard title="Pending POs" value={poCount} change="In transit" trend="up" icon={Truck} />
        <StatCard title="Stock Valuation" value={`₹${Number(summary.totalValuation || 0).toLocaleString('en-IN')}`} change="Live" trend="up" icon={IndianRupee} />
      </div>

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <h2 className="mb-4 text-base font-semibold text-charcoal">Low Stock Materials</h2>
        <DataTable columns={columns} data={lowStockMaterials} emptyMessage="All materials are above minimum stock levels." />
      </div>
    </div>
  );
}
