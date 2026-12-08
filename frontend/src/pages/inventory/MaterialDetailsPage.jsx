import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Boxes } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { LoadingState } from '../../components/common/LoadingState';

export function MaterialDetailsPage() {
  const { id } = useParams();
  const [material, setMaterial] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaterial = async () => {
      try {
        const res = await api.get(`/inventory/${id}`);
        setMaterial(res.data.material);
        setTransactions(res.data.transactions || []);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterial();
  }, [id]);

  if (loading) return <LoadingState message="Loading material details..." />;
  if (!material) return <p className="text-sm text-charcoal-muted">Material not found.</p>;

  const txColumns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => new Date(row.createdAt).toLocaleString('en-IN'),
    },
    { key: 'type', label: 'Type' },
    {
      key: 'quantityChange',
      label: 'Change',
      render: (row) => (
        <span className={row.quantityChange >= 0 ? 'font-semibold text-forest-700' : 'font-semibold text-red-600'}>
          {row.quantityChange >= 0 ? `+${row.quantityChange}` : row.quantityChange} {material.unit}
        </span>
      ),
    },
    {
      key: 'newQuantity',
      label: 'Balance',
      render: (row) => `${row.newQuantity} ${material.unit}`,
    },
    { key: 'notes', label: 'Notes' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={material.materialName}
        subtitle={`Code: ${material.materialCode} • Category: ${material.category}`}
        breadcrumb="Supply Chain / Inventory / Details"
        actions={
          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Inventory
          </Link>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center gap-2.5">
          <Boxes className="h-5 w-5 text-forest-700" />
          <h2 className="text-base font-semibold text-charcoal">Stock Overview</h2>
        </div>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-charcoal-muted">Available Quantity</dt>
            <dd className="mt-0.5 font-semibold text-charcoal">
              {material.availableQuantity} {material.unit}
            </dd>
          </div>
          <div>
            <dt className="text-charcoal-muted">Minimum Level</dt>
            <dd className="mt-0.5 font-semibold text-charcoal">
              {material.minimumStockLevel} {material.unit}
            </dd>
          </div>
          <div>
            <dt className="text-charcoal-muted">Unit Purchase Cost</dt>
            <dd className="mt-0.5 font-semibold text-charcoal">₹{material.unitPurchaseCost}</dd>
          </div>
          <div>
            <dt className="text-charcoal-muted">Storage Location</dt>
            <dd className="mt-0.5 font-semibold text-charcoal">{material.storageLocation || '—'}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
        <h2 className="mb-4 text-base font-semibold text-charcoal">Recent Stock Movements</h2>
        <DataTable columns={txColumns} data={transactions} emptyMessage="No stock movements recorded." />
      </div>
    </div>
  );
}
