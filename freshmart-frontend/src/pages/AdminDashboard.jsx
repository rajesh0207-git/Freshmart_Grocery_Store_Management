import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { 
  DollarSign, Users, ClipboardList, Package, AlertTriangle, 
  TrendingUp, BarChart3, AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ total_users: 0, total_products: 0, total_orders: 0, total_revenue: 0 });
  const [orderStats, setOrderStats] = useState([]);
  const [productSales, setProductSales] = useState([]);
  const [inventoryReport, setInventoryReport] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, orderStatsRes, salesRes, inventoryRes, lowStockRes] = await Promise.all([
        api.get('/api/admin/analytics/dashboard'),
        api.get('/api/admin/analytics/orders'),
        api.get('/api/admin/analytics/product-sales'),
        api.get('/api/admin/analytics/inventory-report'),
        api.get('/api/admin/analytics/low-stock')
      ]);

      setStats(statsRes.data);
      
      // Map order stats to PieChart friendly array
      const orders = orderStatsRes.data;
      setOrderStats([
        { name: 'Pending', value: orders.pending_orders, color: '#94a3b8' },
        { name: 'Paid', value: orders.confirmed_orders, color: '#3b82f6' },
        { name: 'Delivered', value: orders.delivered_orders, color: '#10b981' },
        { name: 'Cancelled', value: orders.cancelled_orders, color: '#ef4444' }
      ].filter(item => item.value > 0)); // Filter out empty segments

      setProductSales(salesRes.data);
      setInventoryReport(inventoryRes.data);
      setLowStock(lowStockRes.data);
    } catch (error) {
      console.error("Failed to load dashboard statistics:", error);
      toast.error("Access denied or analytics API connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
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
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">Overview Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Real-time charts, shop sales metrics, and stock alerts.</p>
          </div>
          <button 
            onClick={fetchDashboardData}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            Refresh Metrics
          </button>
        </div>

        {/* Analytics Top Cards Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {/* Revenue */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Total Revenue</span>
              <span className="text-2xl font-black text-slate-900 mt-2 block">₹{stats.total_revenue?.toFixed(2)}</span>
            </div>
            <span className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
              <DollarSign className="h-6 w-6" />
            </span>
          </div>

          {/* Users */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Registered Users</span>
              <span className="text-2xl font-black text-slate-900 mt-2 block">{stats.total_users}</span>
            </div>
            <span className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
              <Users className="h-6 w-6" />
            </span>
          </div>

          {/* Orders */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Total Purchases</span>
              <span className="text-2xl font-black text-slate-900 mt-2 block">{stats.total_orders}</span>
            </div>
            <span className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
              <ClipboardList className="h-6 w-6" />
            </span>
          </div>

          {/* Products */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Catalog Products</span>
              <span className="text-2xl font-black text-slate-900 mt-2 block">{stats.total_products}</span>
            </div>
            <span className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-inner">
              <Package className="h-6 w-6" />
            </span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* Bar Chart: Sales Summary */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              Grocery Sales Quantity Summary
            </h3>
            <div className="h-80">
              {productSales.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-400 text-sm">No sales records logged.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productSales}>
                    <XAxis dataKey="product_name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="total_quantity" fill="#10b981" radius={[6, 6, 0, 0]} name="Quantity Sold" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Pie Chart: Order Status */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-500" />
              Purchase Status Split
            </h3>
            <div className="h-80 flex flex-col justify-center items-center">
              {orderStats.length === 0 ? (
                <div className="text-slate-400 text-sm">No orders recorded.</div>
              ) : (
                <>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={orderStats}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {orderStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Legend list */}
                  <div className="flex flex-wrap justify-center gap-4 text-xs font-semibold mt-2">
                    {orderStats.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                        <span className="text-slate-600">{item.name} ({item.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Panel: Low Stock Warnings */}
        <div className="grid grid-cols-1 gap-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display text-md font-bold text-slate-800 mb-6 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500 animate-pulse" />
              Critical Stock Shortages
            </h3>
            {lowStock.length === 0 ? (
              <div className="rounded-2xl bg-green-50/50 border border-green-100 p-6 text-center text-green-700 text-sm font-semibold">
                Perfect! All items are fully stocked above safety thresholds.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-100">
                <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                    <tr>
                      <th className="px-6 py-3.5">Product Name</th>
                      <th className="px-6 py-3.5 text-right">Available Stock</th>
                      <th className="px-6 py-3.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {lowStock.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">{item.product_name}</td>
                        <td className="px-6 py-4 text-right text-amber-600 font-extrabold">{item.available_stock} Units</td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider uppercase bg-amber-55 px-2 py-0.5 rounded-full text-amber-700 bg-amber-100">
                            <AlertCircle className="h-3 w-3" /> Urgent Restock
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
