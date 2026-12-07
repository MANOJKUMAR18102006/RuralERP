import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, UserPlus } from 'lucide-react';
import { useAuth, ROLES } from '../../context/AuthContext';
import { FormInput } from '../../components/common/FormInput';
import { PrimaryButton } from '../../components/common/PrimaryButton';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [clusterName, setClusterName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Cluster Admin');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    register({ name, clusterName, email, role });
    navigate('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-beige-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-card">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-forest-900">RuralERP</h1>
            <p className="text-xs text-charcoal-muted">Cluster Registration</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-charcoal">Register your manufacturing cluster</h2>
        <p className="mt-1 text-sm text-charcoal-muted">
          Set up your rural enterprise workspace in minutes.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <FormInput
            id="name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rajeshwari Devi"
            required
          />
          <FormInput
            id="clusterName"
            label="Cluster / Unit Name"
            value={clusterName}
            onChange={(e) => setClusterName(e.target.value)}
            placeholder="e.g. Kutch Handloom & Craft Cluster"
            required
          />
          <FormInput
            id="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@cluster.org"
            required
          />
          <FormInput
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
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
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <PrimaryButton type="submit" icon={UserPlus} className="w-full">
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
