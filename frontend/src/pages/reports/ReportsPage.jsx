import { BarChart3 } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function ReportsPage() {
  return (
    <ModulePlaceholderPage
      title="Reports & Analytics"
      subtitle="Generate operational, financial, and cluster productivity reports."
      breadcrumb="Analytics / Reports"
      icon={BarChart3}
      features={[
        'Monthly production & yield reports',
        'Artisan wage & attendance exports',
        'Inventory valuation & turnover',
        'CSV / PDF exportable summaries',
      ]}
    />
  );
}
