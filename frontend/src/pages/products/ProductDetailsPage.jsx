import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { LoadingState } from '../../components/common/LoadingState';

export function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.product);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <LoadingState message="Loading product details..." />;
  if (!product) return <p className="text-sm text-charcoal-muted">Product not found.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        subtitle={`SKU: ${product.sku} • Category: ${product.category}`}
        breadcrumb="Operations / Products / Details"
        actions={
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-beige-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center gap-2.5">
            <Package className="h-5 w-5 text-forest-700" />
            <h2 className="text-base font-semibold text-charcoal">Product Specifications</h2>
          </div>
          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-charcoal-muted">Selling Price</dt>
              <dd className="mt-0.5 font-semibold text-charcoal">
                ₹{Number(product.sellingPrice).toLocaleString('en-IN')} / {product.unit}
              </dd>
            </div>
            <div>
              <dt className="text-charcoal-muted">Estimated Production Cost</dt>
              <dd className="mt-0.5 font-semibold text-charcoal">
                ₹{Number(product.estimatedCost || 0).toLocaleString('en-IN')} / {product.unit}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-charcoal-muted">Description</dt>
              <dd className="mt-0.5 text-charcoal">{product.description || 'No description provided.'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
          <h2 className="mb-4 text-base font-semibold text-charcoal">Required Raw Materials</h2>
          {product.requiredMaterials?.length > 0 ? (
            <ul className="space-y-2.5">
              {product.requiredMaterials.map((rm, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between rounded-lg bg-beige-50 px-3 py-2 text-sm"
                >
                  <span className="font-medium text-charcoal">
                    {rm.material?.materialName || 'Material'}
                  </span>
                  <span className="text-charcoal-muted">
                    {rm.quantityPerUnit} {rm.material?.unit || ''}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-charcoal-muted">No raw materials linked yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
