import { useState, useEffect, useCallback } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { DataTable } from '../../components/common/DataTable';
import { LoadingState } from '../../components/common/LoadingState';

const REPORT_TYPES = [
  { value: 'production', label: 'Production Report' },
  { value: 'quality', label: 'Quality Control Report' },
  { value: 'wages', label: 'Artisan Wage Report' },
  { value: 'attendance', label: 'Attendance Report' },
  { value: 'inventory', label: 'Inventory Valuation Report' },
  { value: 'purchases', label: 'Purchase Order Report' },
  { value: 'finance', label: 'Revenue & Expense Report' },
];

export function ReportsPage() {
  const [type, setType] = useState('production');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports', { params: { type, startDate, endDate } });
      setRows(res.data.rows || []);
    } finally {
      setLoading(false);
    }
  }, [type, startDate, endDate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const exportCsv = () => {
    if (!rows.length) return;
    const keys = Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== 'object');
    const csv = [
      keys.join(','),
      ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ruralerp-${type}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatCell = (val) => {
    if (val === null || val === undefined) return '—';
    if (typeof val === 'object') {
      return val.name || val.orderNumber || val.planNumber || val.materialName || JSON.stringify(val);
    }
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
      return new Date(val).toLocaleDateString('en-IN');
    }
    return String(val);
  };

  const columns =
    rows.length > 0
      ? Object.keys(rows[0])
          .filter((k) => !['_id', '__v', 'cluster', 'updatedAt', 'items', 'taskIds', 'attendanceIds'].includes(k))
          .slice(0, 7)
          .map((k) => ({
            key: k,
            label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()),
            render: (row) => formatCell(row[k]),
          }))
      : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Generate operational, quality, inventory, and financial reports with CSV export."
        breadcrumb="Analytics / Reports"
        actions={
          <PrimaryButton icon={Download} onClick={exportCsv} disabled={rows.length === 0}>
            Export CSV
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium"
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt.value} value={rt.value}>
                {rt.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        </div>

        {loading ? (
          <LoadingState message="Generating report..." />
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-charcoal-muted">No records found for this report.</p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-charcoal">
              Showing <span className="font-semibold text-forest-800">{rows.length}</span> record(s) for{' '}
              <span className="font-semibold">{REPORT_TYPES.find((r) => r.value === type)?.label}</span>.
            </p>
            <DataTable columns={columns} data={rows} emptyMessage="No records found." />
          </div>
        )}
      </div>
    </div>
  );
}
