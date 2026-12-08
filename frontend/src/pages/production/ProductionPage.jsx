import { useState, useEffect, useCallback } from 'react';
import { Plus, CheckCircle2, ClipboardList, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { LoadingState } from '../../components/common/LoadingState';

export function ProductionPage() {
  const [tracking, setTracking] = useState({
    activePlans: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    delayedTasks: 0,
    completionRate: 0,
  });
  const [plans, setPlans] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [planForm, setPlanForm] = useState({
    orderId: '',
    productId: '',
    requiredQuantity: 10,
    plannedStartDate: new Date().toISOString().slice(0, 10),
    expectedCompletionDate: '',
  });

  const [taskForm, setTaskForm] = useState({
    taskName: '',
    productionPlanId: '',
    artisanId: '',
    requiredQuantity: 10,
    deadline: '',
    wagePerUnit: 0,
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [trkRes, plnRes, tskRes, ordRes, artRes] = await Promise.all([
        api.get('/production/tracking'),
        api.get('/production/plans'),
        api.get('/production/tasks'),
        api.get('/orders'),
        api.get('/artisans'),
      ]);
      setTracking(trkRes.data.tracking || {});
      setPlans(plnRes.data.plans || []);
      setTasks(tskRes.data.tasks || []);
      setOrders((ordRes.data.orders || []).filter((o) => o.status === 'CONFIRMED' || o.status === 'IN_PRODUCTION'));
      setArtisans(artRes.data.artisans || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/production/plans', planForm);
      setPlanModalOpen(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create production plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/production/tasks', taskForm);
      setTaskModalOpen(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign task.');
    } finally {
      setSaving(false);
    }
  };

  const handleApproveTask = async (taskId) => {
    try {
      await api.patch(`/production/tasks/${taskId}/approve`);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve task.');
    }
  };

  const planColumns = [
    { key: 'planNumber', label: 'Plan #', cellClassName: 'font-medium text-forest-800' },
    { key: 'order', label: 'Order', render: (r) => r.order?.orderNumber || '—' },
    { key: 'product', label: 'Product', render: (r) => r.product?.name || '—' },
    {
      key: 'progress',
      label: 'Progress',
      render: (r) => `${r.completedQuantity} / ${r.requiredQuantity}`,
    },
    {
      key: 'expectedCompletionDate',
      label: 'Due Date',
      render: (r) => new Date(r.expectedCompletionDate).toLocaleDateString('en-IN'),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const taskColumns = [
    { key: 'taskName', label: 'Task', cellClassName: 'font-medium text-charcoal' },
    { key: 'plan', label: 'Plan #', render: (r) => r.productionPlan?.planNumber || '—' },
    { key: 'artisan', label: 'Artisan', render: (r) => r.artisan?.name || '—' },
    {
      key: 'qty',
      label: 'Completed / Req',
      render: (r) => `${r.completedQuantity} / ${r.requiredQuantity}`,
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Approval',
      render: (r) =>
        r.isApproved ? (
          <span className="text-xs font-semibold text-forest-700">Approved</span>
        ) : (
          <button
            type="button"
            onClick={() => handleApproveTask(r._id)}
            className="inline-flex items-center gap-1 rounded-md bg-forest-50 px-2.5 py-1 text-xs font-medium text-forest-800 hover:bg-forest-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approve
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Production & Supervisor Hub"
        subtitle="Plan production batches, assign artisan tasks, and monitor real-time progress."
        breadcrumb="Manufacturing / Production"
        actions={
          <>
            <SecondaryButton icon={RefreshCw} onClick={fetchAll}>
              Refresh
            </SecondaryButton>
            <SecondaryButton
              icon={ClipboardList}
              onClick={() => {
                setError('');
                setTaskModalOpen(true);
              }}
            >
              Assign Task
            </SecondaryButton>
            <PrimaryButton
              icon={Plus}
              onClick={() => {
                setError('');
                setPlanModalOpen(true);
              }}
            >
              New Production Plan
            </PrimaryButton>
          </>
        }
      />

      {/* Tracking KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Active Plans', value: tracking.activePlans },
          { label: 'Total Tasks', value: tracking.totalTasks },
          { label: 'Completed Tasks', value: tracking.completedTasks },
          { label: 'Pending Tasks', value: tracking.pendingTasks },
          { label: 'Delayed Tasks', value: tracking.delayedTasks },
          { label: 'Completion Rate', value: `${tracking.completionRate}%` },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
            <p className="text-xs font-medium text-charcoal-muted">{kpi.label}</p>
            <p className="mt-1 text-2xl font-semibold text-charcoal">{kpi.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading production data..." />
      ) : (
        <>
          <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
            <h2 className="mb-4 text-base font-semibold text-charcoal">Production Plans</h2>
            <DataTable columns={planColumns} data={plans} emptyMessage="No production plans yet." />
          </div>

          <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
            <h2 className="mb-4 text-base font-semibold text-charcoal">Assigned Artisan Tasks</h2>
            <DataTable columns={taskColumns} data={tasks} emptyMessage="No tasks assigned yet." />
          </div>
        </>
      )}

      {/* Create Plan Modal */}
      <Modal
        isOpen={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title="Create Production Plan"
        footer={
          <>
            <SecondaryButton onClick={() => setPlanModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="plan-form" loading={saving} onClick={handleCreatePlan}>
              Create Plan
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="plan-form" onSubmit={handleCreatePlan} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Confirmed Order</label>
            <select
              value={planForm.orderId}
              onChange={(e) => {
                const ord = orders.find((o) => o._id === e.target.value);
                setPlanForm({
                  ...planForm,
                  orderId: e.target.value,
                  productId: ord?.items?.[0]?.product?._id || '',
                  requiredQuantity: ord?.items?.[0]?.quantity || 10,
                });
              }}
              required
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="">Select confirmed order...</option>
              {orders.map((o) => (
                <option key={o._id} value={o._id}>
                  {o.orderNumber} — {o.customer?.name}
                </option>
              ))}
            </select>
          </div>
          <FormInput
            id="pl-qty"
            label="Required Quantity"
            type="number"
            value={planForm.requiredQuantity}
            onChange={(e) => setPlanForm({ ...planForm, requiredQuantity: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              id="pl-start"
              label="Start Date"
              type="date"
              value={planForm.plannedStartDate}
              onChange={(e) => setPlanForm({ ...planForm, plannedStartDate: e.target.value })}
              required
            />
            <FormInput
              id="pl-end"
              label="Expected Completion"
              type="date"
              value={planForm.expectedCompletionDate}
              onChange={(e) => setPlanForm({ ...planForm, expectedCompletionDate: e.target.value })}
              required
            />
          </div>
        </form>
      </Modal>

      {/* Assign Task Modal */}
      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Assign Artisan Task"
        footer={
          <>
            <SecondaryButton onClick={() => setTaskModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="task-form" loading={saving} onClick={handleCreateTask}>
              Assign Task
            </PrimaryButton>
          </>
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <form id="task-form" onSubmit={handleCreateTask} className="space-y-4">
          <FormInput
            id="t-name"
            label="Task Name"
            value={taskForm.taskName}
            onChange={(e) => setTaskForm({ ...taskForm, taskName: e.target.value })}
            placeholder="e.g. Handloom Weaving Batch 1"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">Production Plan</label>
              <select
                value={taskForm.productionPlanId}
                onChange={(e) => setTaskForm({ ...taskForm, productionPlanId: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
              >
                <option value="">Select plan...</option>
                {plans.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.planNumber} ({p.product?.name})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">Artisan</label>
              <select
                value={taskForm.artisanId}
                onChange={(e) => setTaskForm({ ...taskForm, artisanId: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
              >
                <option value="">Select artisan...</option>
                {artisans.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name} ({a.specialization})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormInput
              id="t-qty"
              label="Quantity"
              type="number"
              value={taskForm.requiredQuantity}
              onChange={(e) => setTaskForm({ ...taskForm, requiredQuantity: e.target.value })}
              required
            />
            <FormInput
              id="t-wage"
              label="Wage/Unit (₹)"
              type="number"
              value={taskForm.wagePerUnit}
              onChange={(e) => setTaskForm({ ...taskForm, wagePerUnit: e.target.value })}
            />
            <FormInput
              id="t-due"
              label="Deadline"
              type="date"
              value={taskForm.deadline}
              onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
