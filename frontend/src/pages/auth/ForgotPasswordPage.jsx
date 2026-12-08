import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, KeyRound } from 'lucide-react';
import api from '../../services/api';
import { FormInput } from '../../components/common/FormInput';
import { PrimaryButton } from '../../components/common/PrimaryButton';

export function ForgotPasswordPage() {
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.resetToken) {
        setToken(res.data.resetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      setMessage(res.data.message);
      setStep('done');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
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
            <p className="text-xs text-charcoal-muted">Password Recovery</p>
          </div>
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

        {step === 'request' && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <p className="text-sm text-charcoal-muted">
              Enter your registered email address to generate a password reset token.
            </p>
            <FormInput
              id="email"
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@cluster.org"
              required
            />
            <PrimaryButton type="submit" icon={KeyRound} loading={submitting} className="w-full">
              Request Reset Token
            </PrimaryButton>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <FormInput
              id="token"
              label="Reset Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              required
            />
            <FormInput
              id="newPassword"
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
            />
            <PrimaryButton type="submit" icon={KeyRound} loading={submitting} className="w-full">
              Reset Password
            </PrimaryButton>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center">
            <Link
              to="/login"
              className="inline-block rounded-lg bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-800"
            >
              Return to Sign In
            </Link>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          Remembered your password?{' '}
          <Link to="/login" className="font-medium text-forest-700 hover:text-forest-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
