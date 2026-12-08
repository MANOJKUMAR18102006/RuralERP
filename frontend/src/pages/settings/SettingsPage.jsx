import { useState, useEffect } from 'react';
import { Building2, Save } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { FormInput } from '../../components/common/FormInput';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { LoadingState } from '../../components/common/LoadingState';

export function SettingsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'CLUSTER_ADMIN';

  const [cluster, setCluster] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCluster = async () => {
      try {
        const res = await api.get('/clusters/me');
        setCluster(res.data.cluster);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load cluster settings.');
      } finally {
        setLoading(false);
      }
    };
    fetchCluster();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const res = await api.put('/clusters/me', cluster);
      setCluster(res.data.cluster);
      setMessage('Cluster settings updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update cluster settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading cluster settings..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cluster Settings"
        subtitle="Manage your rural manufacturing cluster profile, location, and contact details."
        breadcrumb="System / Settings"
      />

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-forest-700" />
            <h2 className="text-base font-semibold text-charcoal">Cluster Profile</h2>
          </div>
          {cluster?.code && (
            <span className="rounded-lg bg-beige-100 px-3 py-1 text-xs font-semibold text-forest-900">
              Code: {cluster.code}
            </span>
          )}
        </div>

        {message && (
          <div className="mb-4 rounded-lg border border-forest-200 bg-forest-50 px-3.5 py-2.5 text-sm text-forest-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            id="c-name"
            label="Cluster Name"
            value={cluster?.name || ''}
            onChange={(e) => setCluster({ ...cluster, name: e.target.value })}
            required
          />
          <FormInput
            id="c-village"
            label="Village"
            value={cluster?.village || ''}
            onChange={(e) => setCluster({ ...cluster, village: e.target.value })}
          />
          <FormInput
            id="c-district"
            label="District"
            value={cluster?.district || ''}
            onChange={(e) => setCluster({ ...cluster, district: e.target.value })}
          />
          <FormInput
            id="c-state"
            label="State"
            value={cluster?.state || ''}
            onChange={(e) => setCluster({ ...cluster, state: e.target.value })}
          />
          <FormInput
            id="c-phone"
            label="Contact Phone"
            value={cluster?.contactPhone || ''}
            onChange={(e) => setCluster({ ...cluster, contactPhone: e.target.value })}
          />
          <FormInput
            id="c-email"
            label="Contact Email"
            type="email"
            value={cluster?.contactEmail || ''}
            onChange={(e) => setCluster({ ...cluster, contactEmail: e.target.value })}
          />
        </div>

        <div className="mt-4">
          <FormInput
            id="c-address"
            label="Address"
            value={cluster?.address || ''}
            onChange={(e) => setCluster({ ...cluster, address: e.target.value })}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="c-desc" className="mb-1.5 block text-sm font-medium text-charcoal">
            Description
          </label>
          <textarea
            id="c-desc"
            rows={3}
            value={cluster?.description || ''}
            onChange={(e) => setCluster({ ...cluster, description: e.target.value })}
            className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-charcoal focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
          />
        </div>

        {isAdmin && (
          <div className="mt-6">
            <PrimaryButton type="submit" icon={Save} loading={saving}>
              Save Cluster Settings
            </PrimaryButton>
          </div>
        )}
      </form>
    </div>
  );
}
