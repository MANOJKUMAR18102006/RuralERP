import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Users } from 'lucide-react';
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

export function ProcurementPage() {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    supplier: '',
    expectedDeliveryDate: '',
    status: 'ORDERED',
    items: [{ material: '', quantity: 10, unitCost: 0 }],
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [poRes, supRes, invRes] = await Promise.all([
        api.get('/procurement/purchase-orders', { params: { search, status: statusFilter } }),
        api.get('/procurement/suppliers'),
        api.get('/inventory'),
      ]);
      setPurchaseOrders(poRes.data.purchaseOrders || []);
      setSuppliers(supRes.data.suppliers || []);
      setMaterials(invRes.data.materials || []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setForm({
      supplier: suppliers[0]?._id || '',
      expectedDeliveryDate: '',
      status: 'ORDERED',
      items: [
        {
          material: materials[0]?._id || '',
          quantity: 10,
          unitCost: materials[0]?.unitPurchaseCost || 0,
        },
      ],
    });
    setError('');
    setModalOpen(true);
  };

  const updateItemRow = (idx, field, val) => {
    setForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, items: updated };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/procurement/purchase-orders', form);
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create purchase order.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'poNumber', label: 'PO #', cellClassName: 'font-medium text-forest-800' },
    {
      key: 'supplier',
      label: 'Supplier',
      render: (row) => row.supplier?.name || '—',
    },
    {
      key: 'items',
      label: 'Materials',
      render: (row) => `${row.items?.length || 0} item(s)`,
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (row) => `₹${Number(row.totalAmount).toLocaleString('en-IN')}`,
      cellClassName: 'font-medium',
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
          to={`/procurement/${row._id}`}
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
        title="Procurement Management"
        subtitle="Create purchase orders, track deliveries, and receive raw materials into inventory."
        breadcrumb="Supply Chain / Procurement"
        actions={
          <>
            <Link
              to="/suppliers"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
            >
              <Users className="h-4 w-4" />
              Suppliers
            </Link>
            <PrimaryButton icon={Plus} onClick={openCreate}>
              New Purchase Order
            </PrimaryButton>
          </>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by PO number..."
            className="w-64"
          />
          <FilterDropdown
            value={statusFilter}
            onChange={setStatusFilter}
            label="PO Status"
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Requested', value: 'REQUESTED' },
              { label: 'Ordered', value: 'ORDERED' },
              { label: 'Partial', value: 'PARTIAL' },
              { label: 'Received', value: 'RECEIVED' },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading purchase orders..." />
        ) : (
          <DataTable columns={columns} data={purchaseOrders} emptyMessage="No purchase orders found." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Purchase Order"
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="po-form" loading={saving} onClick={handleCreate}>
              Create PO
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="po-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Supplier</label>
            <select
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              required
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="">Select supplier...</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <FormInput
            id="po-date"
            label="Expected Delivery Date"
            type="date"
            value={form.expectedDeliveryDate}
            onChange={(e) => setForm({ ...form, expectedDeliveryDate: e.target.value })}
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-charcoal">Materials</label>
            <div className="space-y-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <select
                    value={item.material}
                    onChange={(e) => updateItemRow(idx, 'material', e.target.value)}
                    required
                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm"
                  >
                    <option value="">Material...</option>
                    {materials.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.materialName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateItemRow(idx, 'quantity', Number(e.target.value))}
                    className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Unit Cost"
                    value={item.unitCost}
                    onChange={(e) => updateItemRow(idx, 'unitCost', Number(e.target.value))}
                    className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm"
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
