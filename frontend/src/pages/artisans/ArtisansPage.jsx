import { useState, useEffect, useCallback } from 'react';
import { UserPlus, Edit2, Wallet } from 'lucide-react';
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

const EMPTY_ARTISAN = {
  name: '',
  phone: '',
  email: '',
  address: '',
  specialization: 'Handloom Weaving',
  skillsText: '',
  experienceYears: 0,
  wageType: 'PIECE_RATE',
  wageRate: 150,
  availability: 'AVAILABLE',
};

export function ArtisansPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [availFilter, setAvailFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ARTISAN);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [wageMsg, setWageMsg] = useState('');

  const fetchArtisans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/artisans', {
        params: { search, availability: availFilter },
      });
      setArtisans(res.data.artisans || []);
    } finally {
      setLoading(false);
    }
  }, [search, availFilter]);

  useEffect(() => {
    fetchArtisans();
  }, [fetchArtisans]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_ARTISAN);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({
      name: a.name,
      phone: a.phone,
      email: a.email || '',
      address: a.address || '',
      specialization: a.specialization || '',
      skillsText: (a.skills || []).join(', '),
      experienceYears: a.experienceYears || 0,
      wageType: a.wageType || 'PIECE_RATE',
      wageRate: a.wageRate || 0,
      availability: a.availability || 'AVAILABLE',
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
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editing) {
        await api.put(`/artisans/${editing._id}`, payload);
      } else {
        await api.post('/artisans', payload);
      }
      setModalOpen(false);
      fetchArtisans();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save artisan.');
    } finally {
      setSaving(false);
    }
  };

  const handleCalculateWage = async (artisanId) => {
    setWageMsg('');
    setError('');
    try {
      const res = await api.post('/wages/calculate', { artisanId });
      setWageMsg(`Wage calculated: ₹${res.data.wageRecord.totalAmount}`);
    } catch (err) {
      setError(err.response?.data?.message || 'No eligible unpaid work found.');
    }
  };

  const columns = [
    { key: 'name', label: 'Artisan Name', cellClassName: 'font-medium text-charcoal' },
    { key: 'specialization', label: 'Specialization' },
    {
      key: 'wage',
      label: 'Wage Rule',
      render: (r) => `${r.wageType} (₹${r.wageRate})`,
    },
    {
      key: 'availability',
      label: 'Availability',
      render: (r) => <StatusBadge status={r.availability === 'AVAILABLE' ? 'Approved' : 'Pending'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="rounded-md p-1.5 text-charcoal-light hover:bg-beige-100 hover:text-forest-800"
            title="Edit artisan"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleCalculateWage(r._id)}
            className="inline-flex items-center gap-1 rounded-md bg-beige-100 px-2 py-1 text-xs font-medium text-forest-900 hover:bg-beige-200"
            title="Calculate unpaid wages"
          >
            <Wallet className="h-3.5 w-3.5" />
            Calc Wage
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Artisan Management"
        subtitle="Register artisans, manage craft skills, wage rules, and availability."
        breadcrumb="Workforce / Artisans"
        actions={
          <PrimaryButton icon={UserPlus} onClick={openCreate}>
            Register Artisan
          </PrimaryButton>
        }
      />

      {wageMsg && (
        <div className="rounded-lg border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">
          {wageMsg}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search artisans..."
            className="w-64"
          />
          <FilterDropdown
            value={availFilter}
            onChange={setAvailFilter}
            label="Availability"
            options={[
              { label: 'All', value: 'ALL' },
              { label: 'Available', value: 'AVAILABLE' },
              { label: 'Busy', value: 'BUSY' },
              { label: 'On Leave', value: 'ON_LEAVE' },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading artisans..." />
        ) : (
          <DataTable columns={columns} data={artisans} emptyMessage="No artisans registered." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Artisan' : 'Register Artisan'}
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="art-form" loading={saving} onClick={handleSave}>
              {editing ? 'Save Changes' : 'Register'}
            </PrimaryButton>
          </>
        }
      >
        <form id="art-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              id="a-name"
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <FormInput
              id="a-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              id="a-spec"
              label="Specialization"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
            <FormInput
              id="a-exp"
              label="Experience (Years)"
              type="number"
              value={form.experienceYears}
              onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
            />
          </div>
          <FormInput
            id="a-skills"
            label="Skills (comma-separated)"
            value={form.skillsText}
            onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
            placeholder="Weaving, Natural Dyeing"
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">Wage Type</label>
              <select
                value={form.wageType}
                onChange={(e) => setForm({ ...form, wageType: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
              >
                <option value="PIECE_RATE">Piece Rate</option>
                <option value="DAILY">Daily Wage</option>
                <option value="HOURLY">Hourly Wage</option>
              </select>
            </div>
            <FormInput
              id="a-rate"
              label="Wage Rate (₹)"
              type="number"
              value={form.wageRate}
              onChange={(e) => setForm({ ...form, wageRate: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
