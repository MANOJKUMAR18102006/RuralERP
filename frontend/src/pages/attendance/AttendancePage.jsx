import { useState, useEffect, useCallback } from 'react';
import { CalendarCheck } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { LoadingState } from '../../components/common/LoadingState';

export function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    artisanId: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'PRESENT',
    checkInTime: '09:00',
    checkOutTime: '17:00',
    workingHours: 8,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [attRes, artRes] = await Promise.all([
        api.get('/attendance', { params: { date: dateFilter } }),
        api.get('/artisans'),
      ]);
      setRecords(attRes.data.records || []);
      setArtisans(artRes.data.artisans || []);
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleMark = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/attendance', form);
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'artisan', label: 'Artisan', render: (r) => r.artisan?.name || '—' },
    { key: 'checkInTime', label: 'Check In' },
    { key: 'checkOutTime', label: 'Check Out' },
    { key: 'workingHours', label: 'Hours', render: (r) => `${r.workingHours} hrs` },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status === 'PRESENT' ? 'Approved' : 'Pending'} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        subtitle="Record daily artisan attendance, working hours, and prevent duplicate entries."
        breadcrumb="Workforce / Attendance"
        actions={
          <PrimaryButton
            icon={CalendarCheck}
            onClick={() => {
              setForm({
                ...form,
                artisanId: artisans[0]?._id || '',
                date: dateFilter,
              });
              setError('');
              setModalOpen(true);
            }}
          >
            Mark Attendance
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center gap-3">
          <label className="text-sm font-medium text-charcoal">Filter Date:</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm"
          />
        </div>

        {loading ? (
          <LoadingState message="Loading attendance records..." />
        ) : (
          <DataTable columns={columns} data={records} emptyMessage="No attendance records for this date." />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Mark Daily Attendance"
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="att-form" loading={saving} onClick={handleMark}>
              Save Attendance
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="att-form" onSubmit={handleMark} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Artisan</label>
            <select
              value={form.artisanId}
              onChange={(e) => setForm({ ...form, artisanId: e.target.value })}
              required
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="">Select artisan...</option>
              {artisans.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              id="att-date"
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
              >
                <option value="PRESENT">PRESENT</option>
                <option value="HALF_DAY">HALF_DAY</option>
                <option value="ABSENT">ABSENT</option>
                <option value="LEAVE">LEAVE</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormInput
              id="att-in"
              label="Check In"
              type="time"
              value={form.checkInTime}
              onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
            />
            <FormInput
              id="att-out"
              label="Check Out"
              type="time"
              value={form.checkOutTime}
              onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
            />
            <FormInput
              id="att-hrs"
              label="Hours"
              type="number"
              value={form.workingHours}
              onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
