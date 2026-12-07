import { Truck } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function ProcurementPage() {
  return (
    <ModulePlaceholderPage
      title="Procurement Management"
      subtitle="Coordinate local suppliers, purchase requests, purchase orders, and history."
      breadcrumb="Supply Chain / Procurement"
      icon={Truck}
      features={[
        'Local supplier directory',
        'Purchase request approvals',
        'Purchase order generation',
        'Supplier delivery & price history',
      ]}
    />
  );
}
