import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { DataTable } from '../../components/common/DataTable';
import { LoadingState } from '../../components/common/LoadingState';

export function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/audit-logs', { params: { entity: entityFilter } });
      setLogs(res.data.logs || []);
    } finally {
      setLoading(false);
    }
  }, [entityFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const columns = [
    {
      key: 'createdAt',
      label: 'Timestamp',
      render: (r) => new Date(r.createdAt).toLocaleString('en-IN'),
    },
    { key: 'userName', label: 'User', cellClassName: 'font-medium text-charcoal' },
    { key: 'action', label: 'Action', cellClassName: 'font-medium text-forest-800' },
    { key: 'entity', label: 'Entity' },
    { key: 'entityId', label: 'Entity ID' },
    { key: 'summary', label: 'Summary' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Immutable record of critical cluster operations."
        breadcrumb="Administration / Audit Logs"
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4">
          <FilterDropdown
            value={entityFilter}
            onChange={setEntityFilter}
            label="Filter by entity"
            options={[
              { label: 'All Entities', value: 'ALL' },
              { label: 'Order', value: 'Order' },
              { label: 'Payment', value: 'Payment' },
              { label: 'User', value: 'User' },
              { label: 'Inventory', value: 'Inventory' },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading audit logs..." />
        ) : (
          <DataTable columns={columns} data={logs} emptyMessage="No audit logs recorded yet." />
        )}
      </div>
    </div>
  );
}
