import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { RotateCcw, Clock, CheckCircle, XCircle, Package, AlertCircle, Truck, ShieldCheck, CreditCard, ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  PENDING:   { bg: 'bg-amber-100',  text: 'text-amber-700',  icon: Clock,         label: 'Pending Review' },
  APPROVED:  { bg: 'bg-green-100',  text: 'text-green-700',  icon: CheckCircle,   label: 'Approved' },
  REJECTED:  { bg: 'bg-red-100',    text: 'text-red-700',    icon: XCircle,       label: 'Rejected' },
  COMPLETED: { bg: 'bg-blue-100',   text: 'text-blue-700',   icon: CheckCircle,   label: 'Completed' },
};

const StatusBadge = ({ status }) => {
  const s = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${s.bg} ${s.text}`}>
      <Icon className="h-3.5 w-3.5" />
      {s.label}
    </span>
  );
};

// Return tracking steps
const RETURN_STEPS = [
  {
    title: 'Return Requested',
    description: 'Your return request has been submitted for review.',
    statusKey: 'PENDING',
    icon: Clock,
  },
  {
    title: 'Return Approved',
    description: 'Your return has been approved. Pickup will be arranged.',
    statusKey: 'APPROVED',
    icon: ShieldCheck,
  },
  {
    title: 'Refund Processed',
    description: 'Your refund has been processed successfully.',
    statusKey: 'COMPLETED',
    icon: CreditCard,
  },
];

const getStepIndex = (status) => {
  switch (status) {
    case 'PENDING': return 0;
    case 'APPROVED': return 1;
    case 'COMPLETED': return 2;
    default: return 0;
  }
};

const ReturnTracker = ({ status }) => {
  if (status === 'REJECTED') return null;

  const activeIndex = getStepIndex(status);

  return (
    <div className="mt-5 pt-5 border-t border-slate-100">
      <div className="flex items-center gap-2 mb-4">
        <Truck className="h-4 w-4 text-slate-500" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Return Progress</span>
        <div className="ml-auto">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Tracking
          </span>
        </div>
      </div>
      <div className="relative pl-6 space-y-6 border-l-2 border-slate-200 ml-3">
        {RETURN_STEPS.map((step, idx) => {
          const StepIcon = step.icon;
          const isCompleted = idx <= activeIndex;
          const isActive = idx === activeIndex;

          return (
            <div key={idx} className="relative">
              {/* Dot on timeline */}
              <div
                className={`absolute -left-[1.9rem] top-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white transition-all ${
                  isActive
                    ? 'bg-rose-500 text-white shadow-md shadow-rose-200'
                    : isCompleted
                    ? 'bg-rose-200 text-rose-700'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                <StepIcon className="h-3.5 w-3.5" />
              </div>

              {/* Content */}
              <div className="pl-3">
                <h4 className={`text-sm font-bold ${isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                  {step.title}
                </h4>
                <p className={`text-xs mt-0.5 ${isCompleted ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Returns = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReturns = async () => {
    try {
      const res = await api.get('/api/returns/my-returns');
      setReturns(res.data);
    } catch (err) {
      toast.error('Failed to load return requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();

    // Poll for return status updates every 15 seconds
    const interval = setInterval(fetchReturns, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <RotateCcw className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">My Return Requests</h1>
              <p className="text-sm text-slate-500">Track the status of your submitted return requests.</p>
            </div>
          </div>
          <Link
            to="/orders"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>
        </div>
      </div>

      {returns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white py-20 text-center shadow-sm">
          <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
            <Package className="h-8 w-8" />
          </span>
          <h3 className="font-display text-lg font-bold text-slate-800">No return requests yet</h3>
          <p className="mt-1 max-w-xs text-sm text-slate-400">You haven't submitted any return requests. Delivered orders are eligible for returns.</p>
          <Link to="/orders" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
            View My Orders
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {returns.map((req) => (
            <div key={req.id} className="rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              {/* Card header */}
              <div className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50">
                        <RotateCcw className="h-5 w-5 text-rose-500" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Return Request #{req.id}</p>
                        <p className="font-bold text-slate-800">Order #FMRT-00{req.order_id}</p>
                      </div>
                    </div>

                    <div className="ml-13 rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
                      <p className="text-xs font-bold text-slate-400 uppercase mb-1">Reason</p>
                      <p className="text-sm text-slate-700 font-medium">{req.reason}</p>
                    </div>

                    <p className="ml-13 text-xs text-slate-400">
                      Submitted on {new Date(req.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <StatusBadge status={req.status} />
                    {req.status === 'PENDING' && (
                      <p className="mt-2 text-xs text-slate-400 flex items-center gap-1 sm:justify-end">
                        <AlertCircle className="h-3 w-3" />
                        Under review by our team
                      </p>
                    )}
                    {req.status === 'REJECTED' && (
                      <div className="mt-2">
                        <p className="text-xs text-red-500 font-medium">Request was not approved.</p>
                        <p className="text-xs text-slate-400 mt-1">Contact support if you need assistance.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Return Tracking Stepper - shown for PENDING, APPROVED, and COMPLETED */}
                <ReturnTracker status={req.status} />
              </div>

              {/* Approved info banner */}
              {req.status === 'APPROVED' && (
                <div className="mx-5 mb-4 flex items-center gap-3 rounded-xl bg-green-50 border border-green-100 px-4 py-3">
                  <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-green-700">Return Approved!</p>
                    <p className="text-xs text-green-600 mt-0.5">Your return has been approved. A pickup will be scheduled and your refund will be processed soon.</p>
                  </div>
                </div>
              )}

              {/* Completed info banner */}
              {req.status === 'COMPLETED' && (
                <div className="mx-5 mb-4 flex items-center gap-3 rounded-xl bg-blue-50 border border-blue-100 px-4 py-3">
                  <CreditCard className="h-5 w-5 text-blue-500 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-blue-700">Return Complete</p>
                    <p className="text-xs text-blue-600 mt-0.5">Your return is complete and your refund has been processed. Check your payment method for the refund.</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Returns;
