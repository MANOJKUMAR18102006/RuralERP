import { Package } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function ProductsPage() {
  return (
    <ModulePlaceholderPage
      title="Product Catalogue"
      subtitle="Organize handcrafted products, categories, pricing, and specifications."
      breadcrumb="Operations / Products"
      icon={Package}
      features={[
        'Product catalogue & SKU management',
        'Craft categories & artisan tags',
        'Wholesale & retail pricing tiers',
        'Bill of Materials (BOM) linkage',
      ]}
    />
  );
}
