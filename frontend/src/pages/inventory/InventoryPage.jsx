import { Boxes } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function InventoryPage() {
  return (
    <ModulePlaceholderPage
      title="Inventory Management"
      subtitle="Track raw material stock, minimum thresholds, low-stock alerts, and consumption."
      breadcrumb="Supply Chain / Inventory"
      icon={Boxes}
      features={[
        'Raw material stock ledger',
        'Minimum stock threshold alerts',
        'Batch-wise material consumption',
        'Unit-level stock transfers',
      ]}
    />
  );
}
