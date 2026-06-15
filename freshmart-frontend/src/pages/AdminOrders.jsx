import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { ClipboardList, RefreshCw, Calendar, DollarSign, User } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/orders/admin/all');
      setOrders(response.data);
    } catch (error) {
      console.error("Failed to load orders:", error);
      toast.error("Failed to retrieve system orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await api.put(`/api/orders/${orderId}/status`, {
        order_status: newStatus
      });
      toast.success("Order status updated.");
      // Locally update list
      setOrders(prev => 
        prev.map(o => o.id === orderId ? { ...o, order_status: newStatus } : o)
      );
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && orders.length === 0) {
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
              <ClipboardList className="h-8 w-8 text-primary-600" />
              All Client Orders
            </h1>
            <p className="text-slate-500 text-sm mt-1">Review invoices, verify purchases, and adjust shipment flags.</p>
          </div>
          <button
            onClick={fetchOrders}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            Refresh List
          </button>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                <tr>
                  <th className="px-6 py-3.5">Invoice ID</th>
                  <th className="px-6 py-3.5">User ID</th>
                  <th className="px-6 py-3.5">Placed Date</th>
                  <th className="px-6 py-3.5 text-right">Price Paid</th>
                  <th className="px-6 py-3.5 text-center">Status Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    {/* Invoice ID */}
                    <td className="px-6 py-4 font-bold text-slate-900">
                      #FMRT-00{o.id}
                    </td>

                    {/* User ID */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-slate-400" />
                        <span className="text-slate-600 text-xs font-semibold">User ID: {o.user_id}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-xs text-slate-400 font-semibold">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(o.created_at || Date.now()).toLocaleString()}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 text-right font-black text-slate-800">
                      ₹{o.total_amount?.toFixed(2)}
                    </td>

                    {/* Status Toggle */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {updatingId === o.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                        ) : (
                          <select
                            value={o.order_status}
                            onChange={(e) => handleStatusChange(o.id, e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-primary-500 bg-slate-50 text-slate-700 cursor-pointer"
                          >
                            <option value="PENDING">Pending Payment</option>
                            <option value="CONFIRMED">Paid & Confirmed</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                            <option value="RETURN_PENDING">Return Pending</option>
                            <option value="RETURN_APPROVED">Return Approved</option>
                            <option value="RETURN_COMPLETED">Return Completed</option>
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

export default AdminOrders;
