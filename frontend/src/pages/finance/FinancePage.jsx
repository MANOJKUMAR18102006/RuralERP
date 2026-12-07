import { Wallet } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function FinancePage() {
  return (
    <ModulePlaceholderPage
      title="Finance Management"
      subtitle="Handle artisan wages, customer payments, operational expenses, and revenue."
      breadcrumb="Finance / Overview"
      icon={Wallet}
      features={[
        'Piece-rate & daily artisan wage payouts',
        'Customer invoice & payment tracking',
        'Raw material & unit expense ledger',
        'Cluster revenue & margin reports',
      ]}
    />
  );
}
