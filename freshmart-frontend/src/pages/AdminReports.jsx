import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { 
  TrendingUp, Users, Package, FileText, ArrowUpRight, Percent, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminReports = () => {
  const [dailySales, setDailySales] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [customerTrends, setCustomerTrends] = useState(null);
  const [inventoryMovement, setInventoryMovement] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const [dailyRes, monthlyRes, topProductsRes, trendsRes, inventoryRes] = await Promise.all([
        api.get('/api/admin/analytics/daily-sales?days=30'),
        api.get('/api/admin/analytics/monthly-revenue'),
        api.get('/api/admin/analytics/top-products?limit=10'),
        api.get('/api/admin/analytics/customer-trends'),
        api.get('/api/admin/analytics/inventory-movement')
      ]);

      setDailySales(dailyRes.data);
      setMonthlyRevenue(monthlyRes.data);
      setTopProducts(topProductsRes.data);
      setCustomerTrends(trendsRes.data);
      setInventoryMovement(inventoryRes.data);
    } catch (error) {
      console.error("Failed to load business reports:", error);
      toast.error("Failed to load reports data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  if (loading) {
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
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">Business Reports</h1>
            <p className="text-slate-500 text-sm mt-1">In-depth sales analytics, customer trends, and inventory movement.</p>
          </div>
          <button 
            onClick={fetchReportsData}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            Refresh Reports
          </button>
        </div>

        {/* Customer Trends Summary Cards */}
        {customerTrends && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Avg Order Value</span>
                <span className="text-2xl font-black text-slate-900 mt-2 block">₹{customerTrends.avg_order_value?.toFixed(2)}</span>
              </div>
              <span className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                <TrendingUp className="h-6 w-6" />
              </span>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Active Users</span>
                <span className="text-2xl font-black text-slate-900 mt-2 block">{customerTrends.active_users}</span>
              </div>
              <span className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                <Users className="h-6 w-6" />
              </span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Avg Orders / User</span>
                <span className="text-2xl font-black text-slate-900 mt-2 block">{customerTrends.avg_orders_per_active_user?.toFixed(1)}</span>
              </div>
              <span className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                <FileText className="h-6 w-6" />
              </span>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Total Users</span>
                <span className="text-2xl font-black text-slate-900 mt-2 block">{customerTrends.total_users}</span>
              </div>
              <span className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                <Users className="h-6 w-6" />
              </span>
            </div>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Daily Sales Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-500" />
              Daily Revenue (Last 30 Days)
            </h3>
            <div className="h-80">
              {dailySales.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-400 text-sm">No daily sales records found.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailySales}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} tickMargin={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 8 }} name="Revenue" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Monthly Revenue Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              Monthly Revenue
            </h3>
            <div className="h-80">
              {monthlyRevenue.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-400 text-sm">No monthly records found.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} tickMargin={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Data Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Selling Products */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-rose-500" />
              Top Selling Products
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Product</th>
                    <th className="px-6 py-3.5 text-right">Qty Sold</th>
                    <th className="px-6 py-3.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {topProducts.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-400">No product sales yet.</td>
                    </tr>
                  ) : (
                    topProducts.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">{item.product_name}</td>
                        <td className="px-6 py-4 text-right text-emerald-600 font-bold">{item.total_quantity}</td>
                        <td className="px-6 py-4 text-right">₹{item.total_revenue.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inventory Movement */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Package className="h-5 w-5 text-amber-500" />
              Inventory Movement (Turnover)
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-100 max-h-96">
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm relative">
                <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3.5">Product</th>
                    <th className="px-6 py-3.5 text-right">Total Sold</th>
                    <th className="px-6 py-3.5 text-right">Available</th>
                    <th className="px-6 py-3.5 text-right">Turnover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {inventoryMovement.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-slate-400">No inventory data available.</td>
                    </tr>
                  ) : (
                    inventoryMovement.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">{item.product_name}</td>
                        <td className="px-6 py-4 text-right text-indigo-600 font-bold">{item.total_sold}</td>
                        <td className="px-6 py-4 text-right">{item.available_stock}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider bg-slate-100 px-2 py-0.5 rounded-full text-slate-600">
                            {(item.turnover_rate * 100).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminReports;
