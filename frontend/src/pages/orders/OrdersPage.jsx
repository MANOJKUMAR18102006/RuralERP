import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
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

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    customer: '',
    deliveryDeadline: '',
    priority: 'MEDIUM',
    items: [{ product: '', quantity: 1 }],
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const [ordRes, custRes, prodRes] = await Promise.all([
        api.get('/orders', { params: { search, status: statusFilter } }),
        api.get('/customers'),
        api.get('/products'),
      ]);
      setOrders(ordRes.data.orders || []);
      setCustomers(custRes.data.customers || []);
      setProducts(prodRes.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openCreate = () => {
    setForm({
      customer: customers[0]?._id || '',
      deliveryDeadline: '',
      priority: 'MEDIUM',
      items: [{ product: products[0]?._id || '', quantity: 1 }],
    });
    setError('');
    setModalOpen(true);
  };

  const addItemRow = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { product: products[0]?._id || '', quantity: 1 }],
    }));
  };

  const updateItemRow = (idx, field, value) => {
    setForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, items: updated };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/orders', form);
      setModalOpen(false);
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'orderNumber', label: 'Order #', cellClassName: 'font-medium text-forest-800' },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => row.customer?.name || '—',
    },
    {
      key: 'items',
      label: 'Items',
      render: (row) => `${row.items?.length || 0} item(s)`,
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (row) => `₹${Number(row.totalAmount).toLocaleString('en-IN')}`,
      cellClassName: 'font-medium',
    },
    {
      key: 'deliveryDeadline',
      label: 'Deadline',
      render: (row) => new Date(row.deliveryDeadline).toLocaleDateString('en-IN'),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Link
          to={`/orders/${row._id}`}
          className="inline-flex items-center gap-1 rounded-md p-1.5 text-xs font-medium text-forest-700 hover:bg-beige-100"
        >
          <Eye className="h-4 w-4" />
          Details
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        subtitle="Create customer orders, track deadlines, and validate material feasibility."
        breadcrumb="Operations / Orders"
        actions={
          <PrimaryButton icon={Plus} onClick={openCreate}>
            New Order
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by order number..."
            className="w-64"
          />
          <FilterDropdown
            value={statusFilter}
            onChange={setStatusFilter}
            label="Order status"
            options={[
              { label: 'All Statuses', value: 'ALL' },
              ...ORDER_STATUSES.map((s) => ({ label: s, value: s })),
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading orders..." />
        ) : (
          <DataTable columns={columns} data={orders} emptyMessage="No orders found." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Customer Order"
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="order-form" loading={saving} onClick={handleCreate}>
              Create Order
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="order-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Customer</label>
            <select
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
              required
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="o-deadline"
              label="Delivery Deadline"
              type="date"
              value={form.deliveryDeadline}
              onChange={(e) => setForm({ ...form, deliveryDeadline: e.target.value })}
              required
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-charcoal">Order Items</label>
              <button
                type="button"
                onClick={addItemRow}
                className="text-xs font-semibold text-forest-700 hover:text-forest-800"
              >
                + Add Product
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={item.product}
                    onChange={(e) => updateItemRow(idx, 'product', e.target.value)}
                    required
                    className="flex-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm"
                  >
                    <option value="">Select product...</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} (₹{p.sellingPrice})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItemRow(idx, 'quantity', Number(e.target.value))}
                    className="w-24 rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
