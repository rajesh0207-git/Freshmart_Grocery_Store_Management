import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { RotateCcw, RefreshCw, Clock, CheckCircle, XCircle, User, Calendar, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'];

const STATUS_STYLES = {
  PENDING:   { bg: 'bg-amber-100',  text: 'text-amber-700',  icon: Clock,       label: 'Pending' },
  APPROVED:  { bg: 'bg-green-100',  text: 'text-green-700',  icon: CheckCircle, label: 'Approved' },
  REJECTED:  { bg: 'bg-red-100',    text: 'text-red-700',    icon: XCircle,     label: 'Rejected' },
  COMPLETED: { bg: 'bg-blue-100',   text: 'text-blue-700',   icon: CheckCircle, label: 'Completed' },
};

const StatusBadge = ({ status }) => {
  const s = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${s.bg} ${s.text}`}>
      <Icon className="h-3 w-3" />
      {s.label}
    </span>
  );
};

const AdminReturns = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/returns/admin/all');
      setReturns(res.data);
    } catch (err) {
      toast.error('Failed to load return requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReturns(); }, []);

  const handleStatusChange = async (returnId, newStatus) => {
    setUpdatingId(returnId);
    try {
      await api.put(`/api/returns/admin/${returnId}/status`, { status: newStatus });
      toast.success(`Return request ${newStatus.toLowerCase()}.`);
      setReturns(prev => prev.map(r => r.id === returnId ? { ...r, status: newStatus } : r));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && returns.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <RotateCcw className="h-8 w-8 text-rose-500" />
              Return Requests
            </h1>
            <p className="text-slate-500 text-sm mt-1">Review, approve, or reject customer return requests.</p>
          </div>
          <button
            onClick={fetchReturns}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {STATUS_OPTIONS.map(status => {
            const count = returns.filter(r => r.status === status).length;
            const s = STATUS_STYLES[status];
            return (
              <div key={status} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm text-center">
                <p className={`text-2xl font-extrabold ${s.text}`}>{count}</p>
                <p className="text-xs font-semibold text-slate-400 mt-1">{s.label}</p>
              </div>
            );
          })}
        </div>

        {/* Table */}
        {returns.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white py-20 text-center shadow-sm">
            <Package className="h-12 w-12 text-slate-200 mb-4" />
            <h3 className="font-display text-lg font-bold text-slate-700">No return requests found</h3>
            <p className="text-sm text-slate-400 mt-1">When customers submit return requests, they will appear here.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Return ID</th>
                    <th className="px-6 py-3.5">Order</th>
                    <th className="px-6 py-3.5">Customer</th>
                    <th className="px-6 py-3.5">Reason</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Current Status</th>
                    <th className="px-6 py-3.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {returns.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">#{req.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <Package className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-xs font-semibold">#FMRT-00{req.order_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-xs">User #{req.user_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-xs text-slate-600 line-clamp-2">{req.reason}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(req.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-6 py-4 text-center">
                        {updatingId === req.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin text-slate-400 mx-auto" />
                        ) : (
                          <select
                            value={req.status}
                            onChange={(e) => handleStatusChange(req.id, e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-primary-500 bg-slate-50 text-slate-700 cursor-pointer"
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminReturns;
