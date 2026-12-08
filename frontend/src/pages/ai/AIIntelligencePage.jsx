import { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  TrendingUp,
  Boxes,
  Factory,
  AlertTriangle,
  MessageSquare,
  Send,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { LoadingState } from '../../components/common/LoadingState';

const SUGGESTED_QUESTIONS = [
  'Which orders are at risk of delay?',
  'Which materials should we purchase this week?',
  'What is the current inventory situation?',
  'How much did the cluster earn?',
];

export function AIIntelligencePage() {
  const [tab, setTab] = useState('demand');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Demand Forecast
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [periods, setPeriods] = useState(3);
  const [demandData, setDemandData] = useState(null);

  // Material Prediction
  const [wastagePct, setWastagePct] = useState(5);
  const [materialData, setMaterialData] = useState(null);

  // Production Optimization
  const [optData, setOptData] = useState(null);
  const [optMsg, setOptMsg] = useState('');

  // Delay Risk
  const [delayData, setDelayData] = useState(null);

  // AI Assistant
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    api.get('/products').then((res) => setProducts(res.data.products || [])).catch(() => {});
  }, []);

  const loadTab = useCallback(async () => {
    if (tab === 'assistant') return;
    setLoading(true);
    setError('');
    try {
      if (tab === 'demand') {
        const res = await api.get('/ai/demand-forecast', { params: { productId, periods } });
        setDemandData(res.data);
      } else if (tab === 'materials') {
        const res = await api.get('/ai/material-prediction', { params: { wastagePct } });
        setMaterialData(res.data);
      } else if (tab === 'optimization') {
        const res = await api.get('/ai/production-optimization');
        setOptData(res.data);
      } else if (tab === 'delay') {
        const res = await api.get('/ai/delay-prediction');
        setDelayData(res.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'AI service unavailable. Ensure FastAPI is running on port 8000.'
      );
    } finally {
      setLoading(false);
    }
  }, [tab, productId, periods, wastagePct]);

  useEffect(() => {
    loadTab();
  }, [loadTab]);

  const handleApproveProposal = async (p) => {
    setOptMsg('');
    try {
      const res = await api.post('/ai/approve-optimization', {
        productionPlanId: p.productionPlanId,
        artisanId: p.recommendedArtisanId,
        quantity: p.suggestedQuantity,
        deadline: p.deadline,
        wagePerUnit: p.wagePerUnit,
        taskName: `${p.planNumber} — ${p.productName}`,
      });
      setOptMsg(res.data.message);
      loadTab();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve assignment.');
    }
  };

  const handleAsk = async (qText) => {
    const q = (qText || question).trim();
    if (!q) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setAsking(true);
    setError('');
    try {
      const res = await api.post('/ai/assistant', { question: q });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.data.answer, source: res.data.source },
      ]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reach AI assistant.');
    } finally {
      setAsking(false);
    }
  };

  const chartData = [
    ...(demandData?.historical || []).map((h) => ({ period: h.period, actual: h.actual })),
    ...(demandData?.forecast || []).map((f) => ({ period: f.period, predicted: f.predicted })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Intelligence & Predictive Analytics"
        subtitle="Data-driven demand forecasting, BOM material planning, workload optimization, and Gemini assistant."
        breadcrumb="Intelligence / AI Hub"
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-gray-200/80 bg-white p-2 shadow-card">
        {[
          { id: 'demand', label: 'Demand Forecast', icon: TrendingUp },
          { id: 'materials', label: 'Material Prediction', icon: Boxes },
          { id: 'optimization', label: 'Production Optimization', icon: Factory },
          { id: 'delay', label: 'Delay Risk', icon: AlertTriangle },
          { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'bg-forest-800 text-white'
                  : 'text-charcoal-light hover:bg-beige-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {optMsg && (
        <div className="rounded-lg border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">
          {optMsg}
        </div>
      )}

      {loading ? (
        <LoadingState message="Running AI analysis on cluster data..." />
      ) : (
        <>
          {/* A. Demand Forecast */}
          {tab === 'demand' && demandData && (
            <div className="space-y-4 rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">All Products</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={periods}
                    onChange={(e) => setPeriods(Number(e.target.value))}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value={3}>Next 3 Months</option>
                    <option value={6}>Next 6 Months</option>
                  </select>
                </div>
                {demandData.modelName && (
                  <span className="rounded-lg bg-beige-100 px-3 py-1 text-xs font-semibold text-forest-900">
                    {demandData.modelName}
                  </span>
                )}
              </div>

              <p className="text-sm text-charcoal-muted">{demandData.message}</p>

              {chartData.length > 0 && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                      <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="actual" name="Historical Demand" stroke="#27533e" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="predicted" name="Predicted Demand" stroke="#cfb48e" strokeWidth={2.5} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* B. Material Prediction */}
          {tab === 'materials' && materialData && (
            <div className="space-y-4 rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-charcoal">
                  BOM Material Requirement & Purchase Suggestions
                </h2>
                <div className="flex items-center gap-2 text-sm">
                  <label>Wastage %:</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={wastagePct}
                    onChange={(e) => setWastagePct(Number(e.target.value))}
                    className="w-20 rounded-lg border border-gray-200 px-2.5 py-1 text-sm"
                  />
                </div>
              </div>
              <DataTable
                columns={[
                  { key: 'materialName', label: 'Material', cellClassName: 'font-medium' },
                  { key: 'withWastage', label: 'Required (w/ Wastage)', render: (r) => `${r.withWastage} ${r.unit}` },
                  { key: 'availableStock', label: 'Available', render: (r) => `${r.availableStock} ${r.unit}` },
                  {
                    key: 'expectedShortage',
                    label: 'Shortage',
                    render: (r) => (
                      <span className={r.expectedShortage > 0 ? 'font-semibold text-red-600' : 'text-forest-700'}>
                        {r.expectedShortage} {r.unit}
                      </span>
                    ),
                  },
                  {
                    key: 'suggestedPurchaseQty',
                    label: 'Suggested Purchase',
                    render: (r) => `${r.suggestedPurchaseQty} ${r.unit}`,
                  },
                ]}
                data={materialData.recommendations || []}
                emptyMessage="No active order material requirements found."
              />
            </div>
          )}

          {/* C. Production Optimization */}
          {tab === 'optimization' && optData && (
            <div className="space-y-4 rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
              <h2 className="text-base font-semibold text-charcoal">
                Recommended Artisan Task Assignments
              </h2>
              <DataTable
                columns={[
                  { key: 'planNumber', label: 'Plan #', cellClassName: 'font-medium text-forest-800' },
                  { key: 'productName', label: 'Product' },
                  { key: 'recommendedArtisanName', label: 'Recommended Artisan', cellClassName: 'font-medium' },
                  { key: 'suggestedQuantity', label: 'Qty' },
                  { key: 'reason', label: 'Rationale' },
                  {
                    key: 'action',
                    label: 'Supervisor Action',
                    render: (r) => (
                      <PrimaryButton
                        icon={CheckCircle2}
                        onClick={() => handleApproveProposal(r)}
                        className="px-3 py-1 text-xs"
                      >
                        Approve & Assign
                      </PrimaryButton>
                    ),
                  },
                ]}
                data={optData.proposals || []}
                emptyMessage="No pending production plans need assignment."
              />
            </div>
          )}

          {/* D. Delay Risk */}
          {tab === 'delay' && delayData && (
            <div className="space-y-4 rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-charcoal">Order Delay Risk Assessment</h2>
                <span className="rounded-lg bg-beige-100 px-3 py-1 text-xs font-semibold text-forest-900">
                  {delayData.modelType}
                </span>
              </div>
              <p className="text-xs text-charcoal-muted">{delayData.note}</p>
              <DataTable
                columns={[
                  { key: 'orderNumber', label: 'Order #', cellClassName: 'font-medium text-forest-800' },
                  { key: 'customerName', label: 'Customer' },
                  { key: 'daysRemaining', label: 'Days Left' },
                  { key: 'riskScore', label: 'Risk Score', render: (r) => `${r.riskScore}/100` },
                  {
                    key: 'riskLevel',
                    label: 'Risk',
                    render: (r) => (
                      <StatusBadge
                        status={
                          r.riskLevel === 'HIGH'
                            ? 'Critical'
                            : r.riskLevel === 'MEDIUM'
                            ? 'Pending'
                            : 'Approved'
                        }
                      />
                    ),
                  },
                  {
                    key: 'contributingFactors',
                    label: 'Factors',
                    render: (r) => (r.contributingFactors || []).join('; '),
                  },
                ]}
                data={delayData.predictions || []}
                emptyMessage="No active orders to evaluate."
              />
            </div>
          )}

          {/* E. AI Assistant */}
          {tab === 'assistant' && (
            <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
              <div className="mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-forest-700" />
                <h2 className="text-base font-semibold text-charcoal">Gemini AI Business Assistant</h2>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => handleAsk(sq)}
                    className="rounded-full border border-gray-200 bg-beige-50 px-3 py-1 text-xs font-medium text-charcoal hover:bg-beige-100"
                  >
                    {sq}
                  </button>
                ))}
              </div>

              <div className="mb-4 max-h-80 space-y-3 overflow-y-auto rounded-lg border border-gray-100 bg-beige-50/50 p-4">
                {messages.length === 0 ? (
                  <p className="text-center text-sm text-charcoal-muted">
                    Ask a question about your cluster&apos;s orders, inventory, artisans, or finances.
                  </p>
                ) : (
                  messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg p-3 text-sm ${
                        m.role === 'user'
                          ? 'ml-auto max-w-lg bg-forest-800 text-white'
                          : 'mr-auto max-w-2xl border border-gray-200 bg-white text-charcoal'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      {m.source && (
                        <p className="mt-1 text-[10px] text-charcoal-muted">Source: {m.source}</p>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAsk();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about delays, stock shortages, wages, or revenue..."
                  className="flex-1 rounded-lg border border-gray-200 px-3.5 py-2 text-sm focus:border-forest-600 focus:outline-none"
                />
                <PrimaryButton type="submit" icon={Send} loading={asking}>
                  Ask
                </PrimaryButton>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
