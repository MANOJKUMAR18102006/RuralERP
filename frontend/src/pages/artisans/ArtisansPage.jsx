import { Users } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function ArtisansPage() {
  return (
    <ModulePlaceholderPage
      title="Artisan Management"
      subtitle="Manage artisan profiles, craft skills, assigned tasks, and completed work."
      breadcrumb="Workforce / Artisans"
      icon={Users}
      features={[
        'Artisan profiles & village unit mapping',
        'Craft skill & certification matrix',
        'Active work assignments',
        'Completed task & output history',
      ]}
    />
  );
}
