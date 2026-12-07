import { ShoppingBag } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function OrdersPage() {
  return (
    <ModulePlaceholderPage
      title="Order Management"
      subtitle="Manage customer orders, product quantities, deadlines, and fulfillment status."
      breadcrumb="Operations / Orders"
      icon={ShoppingBag}
      features={[
        'Customer order intake & tracking',
        'Product quantity & variant breakdown',
        'Delivery deadline monitoring',
        'Real-time order status updates',
      ]}
    />
  );
}
