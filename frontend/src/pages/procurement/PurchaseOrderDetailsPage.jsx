import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, PackageCheck } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { LoadingState } from '../../components/common/LoadingState';

export function PurchaseOrderDetailsPage() {
  const { id } = useParams();
  const [po, setPo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [receiving, setReceiving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchPO = useCallback(async () => {
    try {
      const res = await api.get(`/procurement/purchase-orders/${id}`);
      setPo(res.data.purchaseOrder);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPO();
  }, [fetchPO]);

  const handleReceiveAll = async () => {
    setError('');
    setMessage('');
    setReceiving(true);
    try {
      const res = await api.post(`/procurement/purchase-orders/${id}/receive`, {});
      setMessage(res.data.message);
      fetchPO();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to receive materials.');
    } finally {
      setReceiving(false);
    }
  };

  if (loading) return <LoadingState message="Loading purchase order..." />;
  if (!po) return <p className="text-sm text-charcoal-muted">Purchase order not found.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Purchase Order ${po.poNumber}`}
        subtitle={`Supplier: ${po.supplier?.name} (${po.supplier?.phone})`}
        breadcrumb="Supply Chain / Procurement / Details"
        actions={
          <Link
            to="/procurement"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Procurement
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

      <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-charcoal">Ordered Materials</h2>
          <StatusBadge status={po.status} />
        </div>

        <div className="divide-y divide-gray-100">
          {po.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-charcoal">{item.material?.materialName}</p>
                <p className="text-xs text-charcoal-muted">
                  Ordered: {item.quantity} {item.material?.unit} • Received: {item.receivedQuantity}{' '}
                  {item.material?.unit} • Unit Cost: ₹{item.unitCost}
                </p>
              </div>
              <p className="font-semibold text-charcoal">
                ₹{Number(item.subtotal).toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4">
          <span className="text-base font-semibold text-charcoal">
            Total: ₹{Number(po.totalAmount).toLocaleString('en-IN')}
          </span>
          {po.status !== 'RECEIVED' && po.status !== 'CANCELLED' && (
            <PrimaryButton icon={PackageCheck} onClick={handleReceiveAll} loading={receiving}>
              Receive Materials & Update Inventory
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}
