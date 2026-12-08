import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, ArrowUpDown, History } from 'lucide-react';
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

const EMPTY_MATERIAL = {
  materialName: '',
  materialCode: '',
  category: 'Yarn',
  unit: 'kg',
  availableQuantity: 0,
  minimumStockLevel: 10,
  unitPurchaseCost: 0,
  storageLocation: '',
};

export function InventoryPage() {
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState({ totalMaterials: 0, lowStockCount: 0, totalValuation: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [form, setForm] = useState(EMPTY_MATERIAL);
  const [adjustForm, setAdjustForm] = useState({ type: 'ADJUSTMENT_ADD', quantity: 1, notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/inventory', {
        params: { search, category: categoryFilter, lowStockOnly },
      });
      setMaterials(res.data.materials || []);
      setCategories(res.data.categories || []);
      setSummary(res.data.summary || { totalMaterials: 0, lowStockCount: 0, totalValuation: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, lowStockOnly]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/inventory', form);
      setAddModalOpen(false);
      setForm(EMPTY_MATERIAL);
      fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add material.');
    } finally {
      setSaving(false);
    }
  };

  const openAdjustModal = (mat) => {
    setSelectedMaterial(mat);
    setAdjustForm({ type: 'ADJUSTMENT_ADD', quantity: 1, notes: '' });
    setError('');
    setAdjustModalOpen(true);
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post(`/inventory/${selectedMaterial._id}/adjust`, adjustForm);
      setAdjustModalOpen(false);
      fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to adjust stock.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'materialCode', label: 'Code', cellClassName: 'font-medium text-forest-800' },
    { key: 'materialName', label: 'Material Name', cellClassName: 'font-medium' },
    { key: 'category', label: 'Category' },
    {
      key: 'availableQuantity',
      label: 'Available',
      render: (row) => `${row.availableQuantity} ${row.unit}`,
    },
    {
      key: 'minimumStockLevel',
      label: 'Min Level',
      render: (row) => `${row.minimumStockLevel} ${row.unit}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusBadge
          status={row.availableQuantity <= row.minimumStockLevel ? 'Critical' : 'Approved'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/inventory/${row._id}`}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => openAdjustModal(row)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="Adjust or consume stock"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        subtitle="Track raw materials, low-stock alerts, valuation, and stock movements."
        breadcrumb="Supply Chain / Inventory"
        actions={
          <>
            <Link
              to="/inventory/transactions"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
            >
              <History className="h-4 w-4" />
              Stock Transactions
            </Link>
            <PrimaryButton icon={Plus} onClick={() => setAddModalOpen(true)}>
              Add Material
            </PrimaryButton>
          </>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">Total Materials</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{summary.totalMaterials}</p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">Low Stock Alerts</p>
          <p className="mt-1 text-2xl font-semibold text-amber-700">{summary.lowStockCount}</p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">Inventory Valuation</p>
          <p className="mt-1 text-2xl font-semibold text-forest-800">
            ₹{Number(summary.totalValuation).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search material name or code..."
            className="w-64"
          />
          <FilterDropdown
            value={categoryFilter}
            onChange={setCategoryFilter}
            label="Category"
            options={[
              { label: 'All Categories', value: 'ALL' },
              ...categories.map((c) => ({ label: c, value: c })),
            ]}
          />
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="rounded border-gray-300 text-forest-700 focus:ring-forest-600"
            />
            Low Stock Only
          </label>
        </div>

        {loading ? (
          <LoadingState message="Loading inventory..." />
        ) : (
          <DataTable columns={columns} data={materials} emptyMessage="No materials found." />
        )}
      </div>

      {/* Add Material Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Raw Material"
        footer={
          <>
            <SecondaryButton onClick={() => setAddModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="mat-form" loading={saving} onClick={handleCreateMaterial}>
              Add Material
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="mat-form" onSubmit={handleCreateMaterial} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="m-name"
              label="Material Name"
              value={form.materialName}
              onChange={(e) => setForm({ ...form, materialName: e.target.value })}
              required
            />
            <FormInput
              id="m-code"
              label="Material Code"
              value={form.materialCode}
              onChange={(e) => setForm({ ...form, materialCode: e.target.value })}
              placeholder="e.g. YARN-01"
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="m-cat"
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
            <FormInput
              id="m-unit"
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormInput
              id="m-qty"
              label="Initial Qty"
              type="number"
              value={form.availableQuantity}
              onChange={(e) => setForm({ ...form, availableQuantity: e.target.value })}
            />
            <FormInput
              id="m-min"
              label="Min Stock"
              type="number"
              value={form.minimumStockLevel}
              onChange={(e) => setForm({ ...form, minimumStockLevel: e.target.value })}
            />
            <FormInput
              id="m-cost"
              label="Unit Cost (₹)"
              type="number"
              value={form.unitPurchaseCost}
              onChange={(e) => setForm({ ...form, unitPurchaseCost: e.target.value })}
            />
          </div>
          <FormInput
            id="m-loc"
            label="Storage Location"
            value={form.storageLocation}
            onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
          />
        </form>
      </Modal>

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        title={`Adjust Stock — ${selectedMaterial?.materialName || ''}`}
        footer={
          <>
            <SecondaryButton onClick={() => setAdjustModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="adj-form" loading={saving} onClick={handleAdjustStock}>
              Record Adjustment
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="adj-form" onSubmit={handleAdjustStock} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Movement Type</label>
            <select
              value={adjustForm.type}
              onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value })}
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="ADJUSTMENT_ADD">Add Stock (Adjustment)</option>
              <option value="CONSUMPTION">Consume Stock (Production)</option>
              <option value="ADJUSTMENT_SUBTRACT">Subtract Stock (Adjustment)</option>
            </select>
          </div>
          <FormInput
            id="adj-qty"
            label={`Quantity (${selectedMaterial?.unit || ''})`}
            type="number"
            value={adjustForm.quantity}
            onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
            required
          />
          <FormInput
            id="adj-notes"
            label="Notes / Reason"
            value={adjustForm.notes}
            onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
}
