import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { Tag, Plus, Edit2, Trash2, CheckCircle, XCircle, Calendar, RefreshCcw, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    coupon_code: '',
    discount_type: 'PERCENTAGE',
    discount_value: '',
    minimum_order_amount: '',
    expiry_date: '',
    usage_limit: ''
  });

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/coupons/');
      setCoupons(response.data);
    } catch (error) {
      toast.error("Failed to fetch coupons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        discount_value: parseFloat(formData.discount_value),
        minimum_order_amount: parseFloat(formData.minimum_order_amount),
        usage_limit: parseInt(formData.usage_limit),
        expiry_date: new Date(formData.expiry_date).toISOString()
      };

      await api.post('/api/coupons/', payload);
      toast.success("Coupon created successfully!");
      setShowModal(false);
      setFormData({
        coupon_code: '',
        discount_type: 'PERCENTAGE',
        discount_value: '',
        minimum_order_amount: '',
        expiry_date: '',
        usage_limit: ''
      });
      fetchCoupons();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to create coupon.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (couponId) => {
    try {
      await api.put(`/api/coupons/${couponId}/toggle`);
      toast.success("Coupon status updated!");
      fetchCoupons();
    } catch (error) {
      toast.error("Failed to update status.");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-display font-extrabold text-slate-900 flex items-center gap-3">
              <span className="bg-primary-100 text-primary-600 p-2 rounded-xl">
                <Tag className="h-6 w-6" />
              </span>
              Coupons Management
            </h1>
            <p className="text-slate-500 mt-2">Create and manage discount codes.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-md shadow-primary-200 active:scale-95"
          >
            <Plus className="h-4 w-4" /> Add Coupon
          </button>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.length === 0 ? (
              <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                <Tag className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-700">No coupons found</h3>
                <p className="text-slate-500 text-sm mt-1">Create your first coupon to offer discounts.</p>
              </div>
            ) : (
              coupons.map((coupon) => {
                const isExpired = new Date(coupon.expiry_date) < new Date();
                return (
                  <div key={coupon.id} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 border-dashed inline-block">
                        <span className="font-mono font-bold text-lg text-slate-800 tracking-wider">
                          {coupon.coupon_code}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleStatus(coupon.id)}
                          title={coupon.is_active ? "Deactivate" : "Activate"}
                          className={`p-2 rounded-xl transition-colors ${
                            coupon.is_active
                              ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              : "bg-slate-50 text-slate-400 hover:bg-slate-200"
                          }`}
                        >
                          {coupon.is_active ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-3 mt-2">
                      <div>
                        <span className="text-3xl font-extrabold text-primary-600">
                          {coupon.discount_type === 'PERCENTAGE' ? `${coupon.discount_value}%` : `₹${coupon.discount_value}`}
                        </span>
                        <span className="text-sm font-semibold text-slate-500 ml-2">OFF</span>
                      </div>
                      
                      <div className="text-sm text-slate-600 flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-slate-400" />
                        Min. Order: <span className="font-bold text-slate-800">₹{coupon.minimum_order_amount}</span>
                      </div>
                      
                      <div className="text-sm text-slate-600 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        Expires: <span className={`font-bold ${isExpired ? 'text-red-500' : 'text-slate-800'}`}>
                          {new Date(coupon.expiry_date).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="text-sm text-slate-600 flex items-center gap-2">
                        <RefreshCcw className="h-4 w-4 text-slate-400" />
                        Usage: <span className="font-bold text-slate-800">{coupon.used_count} / {coupon.usage_limit}</span>
                      </div>
                    </div>
                    
                    {isExpired && (
                      <div className="mt-4 bg-red-50 text-red-600 text-xs font-bold px-3 py-2 rounded-lg text-center uppercase tracking-wide">
                        Expired
                      </div>
                    )}
                    {!coupon.is_active && !isExpired && (
                      <div className="mt-4 bg-slate-100 text-slate-500 text-xs font-bold px-3 py-2 rounded-lg text-center uppercase tracking-wide">
                        Inactive
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Add Coupon Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4 overflow-y-auto pt-20 pb-10">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 animate-fade-in relative my-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-extrabold text-slate-900">Create New Coupon</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Coupon Code</label>
                  <input
                    type="text"
                    name="coupon_code"
                    value={formData.coupon_code}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. SUMMER20"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm font-bold text-slate-800 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 uppercase"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Discount Type</label>
                    <select
                      name="discount_type"
                      value={formData.discount_type}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold text-slate-800 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 bg-white"
                    >
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Fixed Amount (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Discount Value</label>
                    <input
                      type="number"
                      name="discount_value"
                      value={formData.discount_value}
                      onChange={handleInputChange}
                      required
                      min="1"
                      placeholder="e.g. 20"
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Minimum Order Amount (₹)</label>
                  <input
                    type="number"
                    name="minimum_order_amount"
                    value={formData.minimum_order_amount}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="e.g. 500"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Usage Limit (Total Uses)</label>
                    <input
                      type="number"
                      name="usage_limit"
                      value={formData.usage_limit}
                      onChange={handleInputChange}
                      required
                      min="1"
                      placeholder="e.g. 100"
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Expiry Date</label>
                    <input
                      type="datetime-local"
                      name="expiry_date"
                      value={formData.expiry_date}
                      onChange={handleInputChange}
                      required
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 bg-white"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Creating...' : 'Create Coupon'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminCoupons;
