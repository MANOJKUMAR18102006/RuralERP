import { useState, useEffect, useCallback } from 'react';
import { UserPlus, Edit2 } from 'lucide-react';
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

const CUSTOMER_TYPES = ['RETAIL', 'WHOLESALE', 'BOUTIQUE', 'EXPORT', 'INSTITUTIONAL'];

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  address: '',
  customerType: 'RETAIL',
};

export function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers', {
        params: { search, customerType: typeFilter },
      });
      setCustomers(res.data.customers || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      address: c.address || '',
      customerType: c.customerType || 'RETAIL',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/customers/${editing._id}`, form);
      } else {
        await api.post('/customers', form);
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save customer.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Customer Name', cellClassName: 'font-medium text-charcoal' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    {
      key: 'customerType',
      label: 'Type',
      render: (row) => (
        <span className="rounded-md bg-beige-100 px-2 py-0.5 text-xs font-medium text-forest-900">
          {row.customerType}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          type="button"
          onClick={() => openEdit(row)}
          className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
          title="Edit customer"
        >
          <Edit2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Manage retail, wholesale, boutique, and institutional buyers."
        breadcrumb="Operations / Customers"
        actions={
          <PrimaryButton icon={UserPlus} onClick={openCreate}>
            Register Customer
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, phone, or email..."
            className="w-64"
          />
          <FilterDropdown
            value={typeFilter}
            onChange={setTypeFilter}
            label="Customer type"
            options={[
              { label: 'All Types', value: 'ALL' },
              ...CUSTOMER_TYPES.map((t) => ({ label: t, value: t })),
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading customers..." />
        ) : (
          <DataTable columns={columns} data={customers} emptyMessage="No customers registered." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Register Customer'}
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="customer-form" loading={saving} onClick={handleSave}>
              {editing ? 'Save Changes' : 'Register'}
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="customer-form" onSubmit={handleSave} className="space-y-4">
          <FormInput
            id="c-name"
            label="Customer Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="c-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
            <FormInput
              id="c-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="c-type" className="mb-1.5 block text-sm font-medium text-charcoal">
              Customer Type
            </label>
            <select
              id="c-type"
              value={form.customerType}
              onChange={(e) => setForm({ ...form, customerType: e.target.value })}
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              {CUSTOMER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <FormInput
            id="c-addr"
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
}
