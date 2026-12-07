import { ShieldCheck } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function QualityPage() {
  return (
    <ModulePlaceholderPage
      title="Quality Control"
      subtitle="Standardize quality inspections, defect tracking, and batch approvals."
      breadcrumb="Manufacturing / Quality Control"
      icon={ShieldCheck}
      features={[
        'Batch quality inspection checklists',
        'Defect categorization & root cause',
        'Product approval & rejection workflows',
        'Artisan quality scorecards',
      ]}
    />
  );
}
