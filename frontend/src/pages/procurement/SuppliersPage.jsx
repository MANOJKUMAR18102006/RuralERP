import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { DataTable } from '../../components/common/DataTable';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { LoadingState } from '../../components/common/LoadingState';

const EMPTY_SUPPLIER = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  suppliedMaterialsText: '',
};

export function SuppliersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'CLUSTER_ADMIN';
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SUPPLIER);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/procurement/suppliers', { params: { search } });
      setSuppliers(res.data.suppliers || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_SUPPLIER);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      name: s.name,
      contactPerson: s.contactPerson || '',
      phone: s.phone,
      email: s.email || '',
      address: s.address || '',
      suppliedMaterialsText: (s.suppliedMaterials || []).join(', '),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        suppliedMaterials: form.suppliedMaterialsText
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean),
      };
      if (editing) {
        await api.put(`/procurement/suppliers/${editing._id}`, payload);
      } else {
        await api.post('/procurement/suppliers', payload);
      }
      setModalOpen(false);
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save supplier.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    try {
      await api.delete(`/procurement/suppliers/${s._id}`);
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete supplier.');
    }
  };

  const columns = [
    { key: 'name', label: 'Supplier Name', cellClassName: 'font-medium text-charcoal' },
    { key: 'contactPerson', label: 'Contact Person' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    {
      key: 'suppliedMaterials',
      label: 'Materials',
      render: (row) => (row.suppliedMaterials || []).join(', ') || '—',
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="Edit supplier"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleDelete(row)}
              className="rounded-md p-1.5 text-charcoal-light hover:bg-red-50 hover:text-red-600"
              title="Delete supplier"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        subtitle="Manage raw material vendors and local craft suppliers."
        breadcrumb="Supply Chain / Suppliers"
        actions={
          <PrimaryButton icon={Plus} onClick={openCreate}>
            Add Supplier
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search suppliers..."
            className="w-64"
          />
        </div>

        {loading ? (
          <LoadingState message="Loading suppliers..." />
        ) : (
          <DataTable columns={columns} data={suppliers} emptyMessage="No suppliers found." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Supplier' : 'Add Supplier'}
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="sup-form" loading={saving} onClick={handleSave}>
              {editing ? 'Save Changes' : 'Add Supplier'}
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="sup-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="s-name"
              label="Supplier Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <FormInput
              id="s-person"
              label="Contact Person"
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="s-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
            <FormInput
              id="s-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <FormInput
            id="s-addr"
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <FormInput
            id="s-mats"
            label="Supplied Materials (comma-separated)"
            value={form.suppliedMaterialsText}
            onChange={(e) => setForm({ ...form, suppliedMaterialsText: e.target.value })}
            placeholder="Organic Cotton Yarn, Natural Indigo"
          />
        </form>
      </Modal>
    </div>
  );
}
