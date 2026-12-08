import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { LoadingState } from '../../components/common/LoadingState';

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'IN_PRODUCTION',
  'QUALITY_CHECK',
  'READY',
  'DELIVERED',
  'CANCELLED',
];

export function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [feasibility, setFeasibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.order);
      setFeasibility(res.data.feasibility);
      setStatus(res.data.order.status);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleUpdateStatus = async () => {
    setError('');
    setMessage('');
    setUpdating(true);
    try {
      const res = await api.patch(`/orders/${id}/status`, { status });
      setMessage(res.data.message);
      fetchOrder();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingState message="Loading order details..." />;
  if (!order) return <p className="text-sm text-charcoal-muted">Order not found.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNumber}`}
        subtitle={`Customer: ${order.customer?.name} • Deadline: ${new Date(
          order.deliveryDeadline
        ).toLocaleDateString('en-IN')}`}
        breadcrumb="Operations / Orders / Details"
        actions={
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>
        }
      />

      {message && (
        <div className="rounded-lg border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-charcoal">Order Items</h2>
            <StatusBadge status={order.status} />
          </div>

          <div className="divide-y divide-gray-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-charcoal">{item.product?.name}</p>
                  <p className="text-xs text-charcoal-muted">
                    {item.quantity} {item.product?.unit} × ₹{item.unitPrice}
                  </p>
                </div>
                <p className="font-semibold text-charcoal">
                  ₹{Number(item.subtotal).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 text-base font-semibold text-charcoal">
            <span>Total Amount</span>
            <span>₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="space-y-6">
          {/* Status Update */}
          <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
            <h2 className="mb-3 text-base font-semibold text-charcoal">Update Status</h2>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mb-3 w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <PrimaryButton onClick={handleUpdateStatus} loading={updating} className="w-full">
              Update Order Status
            </PrimaryButton>
          </div>

          {/* Material Feasibility */}
          <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
            <div className="mb-3 flex items-center gap-2">
              {feasibility?.feasible ? (
                <CheckCircle2 className="h-5 w-5 text-forest-700" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              )}
              <h2 className="text-base font-semibold text-charcoal">Material Feasibility</h2>
            </div>

            {feasibility?.requirements?.length > 0 ? (
              <ul className="space-y-2 text-xs">
                {feasibility.requirements.map((req) => (
                  <li
                    key={req.materialId}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                      req.feasible ? 'bg-forest-50 text-forest-900' : 'bg-red-50 text-red-800'
                    }`}
                  >
                    <span className="font-medium">{req.materialName}</span>
                    <span>
                      Need {req.required} / Have {req.available} {req.unit}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-charcoal-muted">
                No raw material requirements linked to these products.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
