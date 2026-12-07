import { Factory } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function ProductionPage() {
  return (
    <ModulePlaceholderPage
      title="Production Management"
      subtitle="Plan production batches, assign artisan tasks, and track schedule progress."
      breadcrumb="Manufacturing / Production"
      icon={Factory}
      features={[
        'Batch production planning',
        'Artisan task assignment',
        'Unit-wise production schedules',
        'Real-time task progress tracking',
      ]}
    />
  );
}
