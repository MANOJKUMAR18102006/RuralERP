import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { DataTable } from '../../components/common/DataTable';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { LoadingState } from '../../components/common/LoadingState';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: 'Handloom',
  description: '',
  unit: 'pcs',
  sellingPrice: '',
  estimatedCost: '',
  requiredMaterials: [],
};

export function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, invRes] = await Promise.all([
        api.get('/products', { params: { search, category: categoryFilter } }),
        api.get('/inventory'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(prodRes.data.categories || []);
      setMaterials(invRes.data.materials || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      description: p.description || '',
      unit: p.unit,
      sellingPrice: p.sellingPrice,
      estimatedCost: p.estimatedCost || 0,
      requiredMaterials: (p.requiredMaterials || []).map((rm) => ({
        material: rm.material?._id || rm.material,
        quantityPerUnit: rm.quantityPerUnit,
      })),
    });
    setError('');
    setModalOpen(true);
  };

  const addMaterialRow = () => {
    if (materials.length === 0) return;
    setForm((prev) => ({
      ...prev,
      requiredMaterials: [
        ...prev.requiredMaterials,
        { material: materials[0]._id, quantityPerUnit: 1 },
      ],
    }));
  };

  const updateMaterialRow = (idx, field, val) => {
    setForm((prev) => {
      const updated = [...prev.requiredMaterials];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, requiredMaterials: updated };
    });
  };

  const removeMaterialRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      requiredMaterials: prev.requiredMaterials.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, form);
      } else {
        await api.post('/products', form);
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const columns = [
    { key: 'sku', label: 'SKU', cellClassName: 'font-medium text-forest-800' },
    { key: 'name', label: 'Product Name', cellClassName: 'font-medium' },
    { key: 'category', label: 'Category' },
    { key: 'unit', label: 'Unit' },
    {
      key: 'sellingPrice',
      label: 'Selling Price',
      render: (row) => `₹${Number(row.sellingPrice).toLocaleString('en-IN')}`,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/products/${row._id}`}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="Edit product"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-red-50 hover:text-red-600"
            title="Delete product"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalogue"
        subtitle="Manage handcrafted products, SKUs, pricing, and raw material recipes."
        breadcrumb="Operations / Products"
        actions={
          <PrimaryButton icon={Plus} onClick={openCreate}>
            Add Product
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, SKU, or category..."
            className="w-64"
          />
          <FilterDropdown
            value={categoryFilter}
            onChange={setCategoryFilter}
            label="Category filter"
            options={[
              { label: 'All Categories', value: 'ALL' },
              ...categories.map((c) => ({ label: c, value: c })),
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading products..." />
        ) : (
          <DataTable columns={columns} data={products} emptyMessage="No products found." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="product-form" loading={saving} onClick={handleSave}>
              {editing ? 'Save Changes' : 'Create Product'}
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="product-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="p-name"
              label="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <FormInput
              id="p-sku"
              label="SKU / Code"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g. SHAWL-001"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="p-cat"
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
            <FormInput
              id="p-unit"
              label="Unit of Measurement"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="p-price"
              label="Selling Price (₹)"
              type="number"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              required
            />
            <FormInput
              id="p-cost"
              label="Estimated Cost (₹)"
              type="number"
              value={form.estimatedCost}
              onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-charcoal">Required Raw Materials</label>
              <button
                type="button"
                onClick={addMaterialRow}
                className="text-xs font-semibold text-forest-700 hover:text-forest-800"
              >
                + Add Material
              </button>
            </div>
            <div className="space-y-2">
              {form.requiredMaterials.map((rm, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={rm.material}
                    onChange={(e) => updateMaterialRow(idx, 'material', e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm"
                  >
                    {materials.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.materialName} ({m.unit})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={rm.quantityPerUnit}
                    onChange={(e) => updateMaterialRow(idx, 'quantityPerUnit', Number(e.target.value))}
                    className="w-24 rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeMaterialRow(idx)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
