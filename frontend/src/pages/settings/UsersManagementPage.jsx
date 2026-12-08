import { useState, useEffect, useCallback } from 'react';
import { UserPlus, Edit2, Power } from 'lucide-react';
import api from '../../services/api';
import { ROLES, ROLE_LABELS } from '../../context/AuthContext';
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

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  role: 'ARTISAN',
  craftType: 'Handloom Weaving',
  villageUnit: '',
};

export function UsersManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', {
        params: { search, role: roleFilter, status: statusFilter },
      });
      setUsers(res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      phone: u.phone || '',
      role: u.role,
      craftType: u.artisanProfile?.craftType || 'Handloom Weaving',
      villageUnit: u.artisanProfile?.villageUnit || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser._id}`, form);
      } else {
        await api.post('/users', form);
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (u) => {
    try {
      await api.patch(`/users/${u._id}/toggle-status`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', cellClassName: 'font-medium text-charcoal' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="rounded-md bg-beige-100 px-2 py-0.5 text-xs font-medium text-forest-900">
          {ROLE_LABELS[row.role] || row.role}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.isActive ? 'Approved' : 'Critical'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="Edit user"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-amber-700"
            title={row.isActive ? 'Deactivate user' : 'Activate user'}
          >
            <Power className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Manage cluster team members, assign roles, and control account access."
        breadcrumb="Administration / Users"
        actions={
          <PrimaryButton icon={UserPlus} onClick={openCreateModal}>
            Add User
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name or email..."
            className="w-64"
          />
          <FilterDropdown
            value={roleFilter}
            onChange={setRoleFilter}
            label="Filter by role"
            options={[
              { label: 'All Roles', value: 'ALL' },
              ...ROLES.map((r) => ({ label: ROLE_LABELS[r], value: r })),
            ]}
          />
          <FilterDropdown
            value={statusFilter}
            onChange={setStatusFilter}
            label="Filter by status"
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Inactive', value: 'INACTIVE' },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading cluster users..." />
        ) : (
          <DataTable columns={columns} data={users} emptyMessage="No users found in this cluster." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit User' : 'Create New User'}
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="user-form" loading={saving} onClick={handleSave}>
              {editingUser ? 'Save Changes' : 'Create User'}
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="user-form" onSubmit={handleSave} className="space-y-4">
          <FormInput
            id="u-name"
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          {!editingUser && (
            <>
              <FormInput
                id="u-email"
                label="Email Address"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <FormInput
                id="u-password"
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="u-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div>
              <label htmlFor="u-role" className="mb-1.5 block text-sm font-medium text-charcoal">
                Role
              </label>
              <select
                id="u-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-charcoal focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.role === 'ARTISAN' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                id="u-craft"
                label="Craft Type"
                value={form.craftType}
                onChange={(e) => setForm({ ...form, craftType: e.target.value })}
              />
              <FormInput
                id="u-unit"
                label="Village Unit"
                value={form.villageUnit}
                onChange={(e) => setForm({ ...form, villageUnit: e.target.value })}
              />
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
