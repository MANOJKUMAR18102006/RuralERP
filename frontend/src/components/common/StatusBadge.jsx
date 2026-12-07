const STATUS_STYLES = {
  Completed: 'bg-forest-50 text-forest-700 border-forest-200',
  Approved: 'bg-forest-50 text-forest-700 border-forest-200',
  'In Production': 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'Quality Check': 'bg-amber-50 text-amber-800 border-amber-200',
  Pending: 'bg-gray-100 text-gray-700 border-gray-200',
  Low: 'bg-amber-50 text-amber-800 border-amber-200',
  Critical: 'bg-red-50 text-red-700 border-red-200',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {status}
    </span>
  );
}
