import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { Truck, RefreshCw, MapPin, Calendar, Clipboard } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/deliveries/admin/all');
      setDeliveries(response.data);
    } catch (error) {
      console.error("Failed to load deliveries:", error);
      toast.error("Failed to retrieve delivery logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleStatusChange = async (deliveryId, newStatus) => {
    setUpdatingId(deliveryId);
    try {
      await api.put(`/api/deliveries/${deliveryId}/status`, {
        delivery_status: newStatus
      });
      toast.success("Delivery status updated.");
      // Locally update list
      setDeliveries(prev => 
        prev.map(d => d.id === deliveryId ? { ...d, delivery_status: newStatus } : d)
      );
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update delivery status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && deliveries.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Truck className="h-8 w-8 text-primary-600" />
              Deliveries Control
            </h1>
            <p className="text-slate-500 text-sm mt-1">Dispatch rider logs, tracking status, and drop-off records.</p>
          </div>
          <button
            onClick={fetchDeliveries}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            Refresh Logs
          </button>
        </div>

        {/* Deliveries Table */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                <tr>
                  <th className="px-6 py-3.5">Tracking Code</th>
                  <th className="px-6 py-3.5">Order ID</th>
                  <th className="px-6 py-3.5">Shipping Address</th>
                  <th className="px-6 py-3.5 text-right">Created Date</th>
                  <th className="px-6 py-3.5 text-center">Rider Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {deliveries.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    {/* Tracking ID */}
                    <td className="px-6 py-4 font-bold text-slate-900">
                      #FMRT-TRK-00{d.id}
                    </td>

                    {/* Order ID */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Clipboard className="h-4 w-4 text-slate-400" />
                        <span className="text-slate-600 text-xs font-semibold">Order ID: #{d.order_id}</span>
                      </div>
                    </td>

                    {/* Shipping Address */}
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2 max-w-[280px]">
                        <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                        <span className="text-slate-600 text-xs truncate" title={d.delivery_address}>{d.delivery_address}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-right text-xs text-slate-400 font-semibold">
                      <div className="flex items-center justify-end gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(d.created_at || Date.now()).toLocaleDateString()}
                      </div>
                    </td>

                    {/* Status Dropdown */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {updatingId === d.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                        ) : (
                          <select
                            value={d.delivery_status}
                            onChange={(e) => handleStatusChange(d.id, e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-primary-500 bg-slate-50 text-slate-700 cursor-pointer"
                          >
                            <option value="ASSIGNED">Assigned / Preparing</option>
                            <option value="IN_TRANSIT">In Transit (Out for Delivery)</option>
                            <option value="DELIVERED">Delivered</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDeliveries;
