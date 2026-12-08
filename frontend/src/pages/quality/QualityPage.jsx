import { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Plus } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { LoadingState } from '../../components/common/LoadingState';

export function QualityPage() {
  const [inspections, setInspections] = useState([]);
  const [finishedGoods, setFinishedGoods] = useState([]);
  const [plans, setPlans] = useState([]);
  const [summary, setSummary] = useState({ totalInspected: 0, totalRejected: 0, rejectionRate: 0 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    productionPlanId: '',
    inspectedQuantity: 10,
    approvedQuantity: 10,
    rejectedQuantity: 0,
    defectCategory: '',
    defectDescription: '',
    remarks: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [inspRes, fgRes, plnRes] = await Promise.all([
        api.get('/quality/inspections'),
        api.get('/quality/finished-goods'),
        api.get('/production/plans'),
      ]);
      setInspections(inspRes.data.inspections || []);
      setSummary(inspRes.data.summary || { totalInspected: 0, totalRejected: 0, rejectionRate: 0 });
      setFinishedGoods(fgRes.data.finishedGoods || []);
      setPlans(plnRes.data.plans || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/quality/inspections', form);
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record inspection.');
    } finally {
      setSaving(false);
    }
  };

  const inspectionColumns = [
    { key: 'inspectionNumber', label: 'QC #', cellClassName: 'font-medium text-forest-800' },
    { key: 'plan', label: 'Plan #', render: (r) => r.productionPlan?.planNumber || '—' },
    { key: 'product', label: 'Product', render: (r) => r.product?.name || '—' },
    { key: 'inspectedQuantity', label: 'Inspected' },
    { key: 'approvedQuantity', label: 'Approved', cellClassName: 'font-medium text-forest-700' },
    { key: 'rejectedQuantity', label: 'Rejected', cellClassName: 'font-medium text-red-600' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const fgColumns = [
    { key: 'product', label: 'Product', render: (r) => r.product?.name || '—', cellClassName: 'font-medium' },
    { key: 'sku', label: 'SKU', render: (r) => r.product?.sku || '—' },
    {
      key: 'availableQuantity',
      label: 'Available Approved',
      render: (r) => `${r.availableQuantity} ${r.product?.unit || ''}`,
      cellClassName: 'font-semibold text-forest-800',
    },
    {
      key: 'deliveredQuantity',
      label: 'Delivered',
      render: (r) => `${r.deliveredQuantity} ${r.product?.unit || ''}`,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quality Control & Finished Goods"
        subtitle="Inspect production batches, track defects, and release approved stock."
        breadcrumb="Manufacturing / Quality Control"
        actions={
          <PrimaryButton
            icon={Plus}
            onClick={() => {
              setForm({
                ...form,
                productionPlanId: plans[0]?._id || '',
              });
              setError('');
              setModalOpen(true);
            }}
          >
            New Inspection
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">Total Inspected</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{summary.totalInspected}</p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">Total Rejected</p>
          <p className="mt-1 text-2xl font-semibold text-red-600">{summary.totalRejected}</p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">Rejection Rate</p>
          <p className="mt-1 text-2xl font-semibold text-amber-700">{summary.rejectionRate}%</p>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading quality inspections..." />
      ) : (
        <>
          <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-charcoal">
              <ShieldCheck className="h-5 w-5 text-forest-700" />
              Quality Inspections
            </h2>
            <DataTable columns={inspectionColumns} data={inspections} emptyMessage="No inspections recorded." />
          </div>

          <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
            <h2 className="mb-4 text-base font-semibold text-charcoal">Approved Finished Goods Inventory</h2>
            <DataTable columns={fgColumns} data={finishedGoods} emptyMessage="No approved finished goods yet." />
          </div>
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Quality Inspection"
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="qc-form" loading={saving} onClick={handleCreate}>
              Save Inspection
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="qc-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Production Plan</label>
            <select
              value={form.productionPlanId}
              onChange={(e) => setForm({ ...form, productionPlanId: e.target.value })}
              required
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="">Select plan...</option>
              {plans.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.planNumber} — {p.product?.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormInput
              id="qc-insp"
              label="Inspected"
              type="number"
              value={form.inspectedQuantity}
              onChange={(e) => setForm({ ...form, inspectedQuantity: e.target.value })}
              required
            />
            <FormInput
              id="qc-app"
              label="Approved"
              type="number"
              value={form.approvedQuantity}
              onChange={(e) => setForm({ ...form, approvedQuantity: e.target.value })}
              required
            />
            <FormInput
              id="qc-rej"
              label="Rejected"
              type="number"
              value={form.rejectedQuantity}
              onChange={(e) => setForm({ ...form, rejectedQuantity: e.target.value })}
              required
            />
          </div>
          <FormInput
            id="qc-def"
            label="Defect Category (if any)"
            value={form.defectCategory}
            onChange={(e) => setForm({ ...form, defectCategory: e.target.value })}
            placeholder="e.g. Weaving flaw, Dye stain"
          />
          <FormInput
            id="qc-rem"
            label="Inspection Remarks"
            value={form.remarks}
            onChange={(e) => setForm({ ...form, remarks: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
}
