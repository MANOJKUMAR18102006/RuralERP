import { Settings } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function SettingsPage() {
  return (
    <ModulePlaceholderPage
      title="Cluster Settings"
      subtitle="Configure cluster profile, user roles, permissions, and system preferences."
      breadcrumb="System / Settings"
      icon={Settings}
      features={[
        'Cluster profile & village unit setup',
        'Role-based access control (RBAC)',
        'Notification & alert thresholds',
        'API & AI service integration keys',
      ]}
    />
  );
}
