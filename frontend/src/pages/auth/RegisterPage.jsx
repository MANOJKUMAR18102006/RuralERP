import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth, ROLES, ROLE_LABELS } from '../../context/AuthContext';
import { FormInput } from '../../components/common/FormInput';
import { PrimaryButton } from '../../components/common/PrimaryButton';

export function RegisterPage() {
  const [mode, setMode] = useState('new_cluster');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [clusterName, setClusterName] = useState('');
  const [clusterCode, setClusterCode] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('');
  const [role, setRole] = useState('ARTISAN');
  const [craftType, setCraftType] = useState('Handloom Weaving');
  const [villageUnit, setVillageUnit] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name,
        email,
        password,
        phone,
        role: mode === 'new_cluster' ? 'CLUSTER_ADMIN' : role,
        ...(mode === 'new_cluster'
          ? { clusterName, clusterCode: clusterCode || undefined, village, district, state: stateName }
          : { clusterCode }),
        ...(mode === 'join_cluster' && role === 'ARTISAN'
          ? { craftType, villageUnit }
          : {}),
      };
      await register(payload);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-beige-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 shadow-card">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-forest-900">RuralERP</h1>
            <p className="text-xs text-charcoal-muted">Cluster & User Registration</p>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-beige-100 p-1">
          <button
            type="button"
            onClick={() => setMode('new_cluster')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'new_cluster' ? 'bg-white text-forest-900 shadow-sm' : 'text-charcoal-muted'
            }`}
          >
            Create New Cluster
          </button>
          <button
            type="button"
            onClick={() => setMode('join_cluster')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'join_cluster' ? 'bg-white text-forest-900 shadow-sm' : 'text-charcoal-muted'
            }`}
          >
            Join Existing Cluster
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="name"
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
            <FormInput
              id="phone"
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 xxxxxxxxx"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="email"
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
            <div className="relative">
              <FormInput
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-9 text-charcoal-muted hover:text-charcoal"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === 'new_cluster' ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  id="clusterName"
                  label="Cluster Name"
                  value={clusterName}
                  onChange={(e) => setClusterName(e.target.value)}
                  placeholder="Clustern Name"
                  required
                />
                <FormInput
                  id="clusterCode"
                  label="Cluster Code (Optional)"
                  value={clusterCode}
                  onChange={(e) => setClusterCode(e.target.value)}
                  placeholder="e.g. KUTCH-01"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormInput
                  id="village"
                  label="Village"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="Enter village name"
                />
                <FormInput
                  id="district"
                  label="District"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Enter district name"
                />
                <FormInput
                  id="state"
                  label="State"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Enter state name"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  id="joinClusterCode"
                  label="Cluster Code"
                  value={clusterCode}
                  onChange={(e) => setClusterCode(e.target.value)}
                  placeholder="Enter the joinCluster Code"
                  required
                />
                <div>
                  <label htmlFor="role" className="mb-1.5 block text-sm font-medium text-charcoal">
                    Role
                  </label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-charcoal focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
                  >
                    {ROLES.filter((r) => r !== 'CLUSTER_ADMIN').map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {role === 'ARTISAN' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormInput
                    id="craftType"
                    label="Craft Type"
                    value={craftType}
                    onChange={(e) => setCraftType(e.target.value)}
                    placeholder="Handloom Weaving"
                  />
                  <FormInput
                    id="villageUnit"
                    label="Village Unit"
                    value={villageUnit}
                    onChange={(e) => setVillageUnit(e.target.value)}
                    placeholder="Unit A — Bhujodi"
                  />
                </div>
              )}
            </>
          )}

          <PrimaryButton type="submit" icon={UserPlus} loading={submitting} className="w-full">
            Create Account
          </PrimaryButton>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-forest-700 hover:text-forest-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
