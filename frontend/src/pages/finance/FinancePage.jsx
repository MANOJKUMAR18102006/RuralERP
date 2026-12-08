import { useState, useEffect, useCallback } from 'react';
import { Plus, Wallet } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { SecondaryButton } from '../../components/common/SecondaryButton';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { LoadingState } from '../../components/common/LoadingState';

export function FinancePage() {
  const [dashboard, setDashboard] = useState({
    cashReceived: 0,
    outstandingCustomerPayments: 0,
    totalExpenses: 0,
    totalPurchases: 0,
    pendingWages: 0,
    paidWages: 0,
    netOperatingBalance: 0,
  });
  const [wages, setWages] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [tab, setTab] = useState('wages');
  const [loading, setLoading] = useState(true);
  const [expenseModal, setExpenseModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [expForm, setExpForm] = useState({
    category: 'UTILITIES',
    description: '',
    amount: '',
    reference: '',
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, wageRes, expRes, txRes] = await Promise.all([
        api.get('/finance/dashboard'),
        api.get('/wages'),
        api.get('/finance/expenses'),
        api.get('/finance/transactions'),
      ]);
      setDashboard(dashRes.data.dashboard || {});
      setWages(wageRes.data.records || []);
      setExpenses(expRes.data.expenses || []);
      setTransactions(txRes.data.transactions || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handlePayWage = async (wageRecordId) => {
    setError('');
    setMessage('');
    try {
      const res = await api.post('/finance/payments', {
        wageRecordId,
        paymentMethod: 'BANK_TRANSFER',
      });
      setMessage(res.data.message);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment.');
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/finance/expenses', expForm);
      setExpenseModal(false);
      setExpForm({ category: 'UTILITIES', description: '', amount: '', reference: '' });
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record expense.');
    } finally {
      setSaving(false);
    }
  };

  const wageColumns = [
    { key: 'artisan', label: 'Artisan', render: (r) => r.artisan?.name || '—', cellClassName: 'font-medium' },
    { key: 'wageType', label: 'Type' },
    { key: 'unitsOrDays', label: 'Units / Days' },
    {
      key: 'totalAmount',
      label: 'Amount',
      render: (r) => `₹${Number(r.totalAmount).toLocaleString('en-IN')}`,
      cellClassName: 'font-semibold',
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status === 'PAID' ? 'Approved' : 'Pending'} />,
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) =>
        r.status !== 'PAID' ? (
          <PrimaryButton onClick={() => handlePayWage(r._id)} className="px-3 py-1 text-xs">
            Pay Now
          </PrimaryButton>
        ) : (
          <span className="text-xs text-forest-700">Paid</span>
        ),
    },
  ];

  const expenseColumns = [
    { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString('en-IN') },
    { key: 'category', label: 'Category' },
    { key: 'description', label: 'Description', cellClassName: 'font-medium' },
    {
      key: 'amount',
      label: 'Amount',
      render: (r) => `₹${Number(r.amount).toLocaleString('en-IN')}`,
      cellClassName: 'font-semibold text-red-600',
    },
  ];

  const txColumns = [
    { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString('en-IN') },
    { key: 'type', label: 'Type' },
    { key: 'description', label: 'Description' },
    {
      key: 'amount',
      label: 'Amount',
      render: (r) => (
        <span className={r.amount >= 0 ? 'font-semibold text-forest-700' : 'font-semibold text-red-600'}>
          ₹{Number(r.amount).toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance Management"
        subtitle="Track cash received, outstanding receivables, artisan wages, and expenses."
        breadcrumb="Finance / Overview"
        actions={
          <PrimaryButton icon={Plus} onClick={() => setExpenseModal(true)}>
            Record Expense
          </PrimaryButton>
        }
      />

      {message && (
        <div className="rounded-lg border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Financial KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Cash Received', value: `₹${Number(dashboard.cashReceived).toLocaleString('en-IN')}` },
          { label: 'Outstanding', value: `₹${Number(dashboard.outstandingCustomerPayments).toLocaleString('en-IN')}` },
          { label: 'Total Expenses', value: `₹${Number(dashboard.totalExpenses).toLocaleString('en-IN')}` },
          { label: 'Total Purchases', value: `₹${Number(dashboard.totalPurchases).toLocaleString('en-IN')}` },
          { label: 'Pending Wages', value: `₹${Number(dashboard.pendingWages).toLocaleString('en-IN')}` },
          { label: 'Net Balance', value: `₹${Number(dashboard.netOperatingBalance).toLocaleString('en-IN')}` },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-card">
            <p className="text-xs font-medium text-charcoal-muted">{kpi.label}</p>
            <p className="mt-1 text-lg font-semibold text-charcoal">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card">
        <div className="mb-4 flex gap-2 border-b border-gray-100 pb-3">
          {[
            { id: 'wages', label: 'Artisan Wages' },
            { id: 'expenses', label: 'Expenses' },
            { id: 'transactions', label: 'Financial Ledger' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-forest-800 text-white' : 'text-charcoal-muted hover:bg-beige-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState message="Loading financial records..." />
        ) : tab === 'wages' ? (
          <DataTable columns={wageColumns} data={wages} emptyMessage="No wage records found." />
        ) : tab === 'expenses' ? (
          <DataTable columns={expenseColumns} data={expenses} emptyMessage="No expenses recorded." />
        ) : (
          <DataTable columns={txColumns} data={transactions} emptyMessage="No financial transactions yet." />
        )}
      </div>

      <Modal
        isOpen={expenseModal}
        onClose={() => setExpenseModal(false)}
        title="Record Operational Expense"
        footer={
          <>
            <SecondaryButton onClick={() => setExpenseModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" form="exp-form" loading={saving} onClick={handleCreateExpense}>
              Save Expense
            </PrimaryButton>
          </>
        }
      >
        <form id="exp-form" onSubmit={handleCreateExpense} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Category</label>
            <select
              value={expForm.category}
              onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="UTILITIES">UTILITIES</option>
              <option value="TRANSPORT">TRANSPORT</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
              <option value="PACKAGING">PACKAGING</option>
              <option value="RAW_MATERIALS">RAW_MATERIALS</option>
              <option value="OTHER">OTHER</option>
            </select>
          </div>
          <FormInput
            id="exp-desc"
            label="Description"
            value={expForm.description}
            onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
            required
          />
          <FormInput
            id="exp-amt"
            label="Amount (₹)"
            type="number"
            value={expForm.amount}
            onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
            required
          />
        </form>
      </Modal>
    </div>
  );
}
