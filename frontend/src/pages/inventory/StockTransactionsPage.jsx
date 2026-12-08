import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { DataTable } from '../../components/common/DataTable';
import { LoadingState } from '../../components/common/LoadingState';

export function StockTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/inventory/transactions', { params: { type: typeFilter } });
      setTransactions(res.data.transactions || []);
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const columns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => new Date(row.createdAt).toLocaleString('en-IN'),
    },
    {
      key: 'material',
      label: 'Material',
      render: (row) => `${row.material?.materialName || '—'} (${row.material?.materialCode || ''})`,
    },
    { key: 'type', label: 'Type' },
    {
      key: 'quantityChange',
      label: 'Change',
      render: (row) => (
        <span className={row.quantityChange >= 0 ? 'font-semibold text-forest-700' : 'font-semibold text-red-600'}>
          {row.quantityChange >= 0 ? `+${row.quantityChange}` : row.quantityChange} {row.material?.unit || ''}
        </span>
      ),
    },
    {
      key: 'newQuantity',
      label: 'New Balance',
      render: (row) => `${row.newQuantity} ${row.material?.unit || ''}`,
    },
    { key: 'referenceId', label: 'Reference' },
    { key: 'notes', label: 'Notes' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Transactions"
        subtitle="Complete audit trail of all inventory movements."
        breadcrumb="Supply Chain / Inventory / Transactions"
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

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4">
          <FilterDropdown
            value={typeFilter}
            onChange={setTypeFilter}
            label="Transaction type"
            options={[
              { label: 'All Types', value: 'ALL' },
              { label: 'Initial Stock', value: 'INITIAL_STOCK' },
              { label: 'Purchase Receipt', value: 'PURCHASE_RECEIPT' },
              { label: 'Consumption', value: 'CONSUMPTION' },
              { label: 'Adjustment (+)', value: 'ADJUSTMENT_ADD' },
              { label: 'Adjustment (-)', value: 'ADJUSTMENT_SUBTRACT' },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading transactions..." />
        ) : (
          <DataTable columns={columns} data={transactions} emptyMessage="No transactions found." />
        )}
      </div>
    </div>
  );
}
