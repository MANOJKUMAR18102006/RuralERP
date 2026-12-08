import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { LoadingState } from '../../components/common/LoadingState';

export function ArtisanDashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/artisans/my-dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load artisan dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleCompleteTask = async (task) => {
    setUpdatingId(task._id);
    try {
      await api.patch(`/production/tasks/${task._id}/progress`, {
        completedQuantity: task.requiredQuantity,
        status: 'COMPLETED',
      });
      fetchDashboard();
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <LoadingState message="Loading your artisan workspace..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        {error}
      </div>
    );
  }

  const taskColumns = [
    { key: 'taskName', label: 'Task', cellClassName: 'font-medium text-charcoal' },
    { key: 'plan', label: 'Plan', render: (r) => r.productionPlan?.planNumber || '—' },
    {
      key: 'qty',
      label: 'Progress',
      render: (r) => `${r.completedQuantity} / ${r.requiredQuantity}`,
    },
    {
      key: 'deadline',
      label: 'Deadline',
      render: (r) => new Date(r.deadline).toLocaleDateString('en-IN'),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      label: 'Action',
      render: (r) =>
        r.status !== 'COMPLETED' ? (
          <PrimaryButton
            onClick={() => handleCompleteTask(r)}
            loading={updatingId === r._id}
            className="min-h-[40px] px-4 py-2 text-sm"
          >
            {t('artisan.markComplete')}
          </PrimaryButton>
        ) : (
          <span className="text-xs font-medium text-forest-700">
            {r.isApproved ? t('artisan.approved') : t('artisan.awaitingApproval')}
          </span>
        ),
    },
  ];

  const wageColumns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN'),
    },
    { key: 'wageType', label: 'Type' },
    { key: 'unitsOrDays', label: 'Units / Days' },
    {
      key: 'totalAmount',
      label: 'Amount',
      render: (r) => `₹${Number(r.totalAmount).toLocaleString('en-IN')}`,
      cellClassName: 'font-semibold',
    },
    {
      key: 'status',
      label: 'Payment Status',
      render: (r) => <StatusBadge status={r.status === 'PAID' ? 'Approved' : 'Pending'} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Artisan Workspace — ${data.artisan?.name}`}
        subtitle={`Specialization: ${data.artisan?.specialization} • Wage Rule: ${data.artisan?.wageType} (₹${data.artisan?.wageRate})`}
        breadcrumb="Workforce / My Dashboard"
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">{t('artisan.assignedTasks')}</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{data.summary.assignedCount}</p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">{t('artisan.completedTasks')}</p>
          <p className="mt-1 text-2xl font-semibold text-forest-800">{data.summary.completedCount}</p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">{t('artisan.totalEarned')}</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">
            ₹{Number(data.summary.totalEarned).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-charcoal-muted">{t('artisan.totalPaid')}</p>
          <p className="mt-1 text-2xl font-semibold text-forest-700">
            ₹{Number(data.summary.totalPaid).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <h2 className="mb-4 text-base font-semibold text-charcoal">{t('artisan.myTasks')}</h2>
        <DataTable columns={taskColumns} data={data.tasks} emptyMessage="No tasks assigned to you yet." />
      </div>

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <h2 className="mb-4 text-base font-semibold text-charcoal">{t('artisan.wagesHistory')}</h2>
        <DataTable columns={wageColumns} data={data.wages} emptyMessage="No wage records yet." />
      </div>
    </div>
  );
}
