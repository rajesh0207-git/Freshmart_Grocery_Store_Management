import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { Boxes, Save, RefreshCw, AlertTriangle, CheckCircle, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const InventoryManagement = () => {
  const [inventoryList, setInventoryList] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  
  // Track modified stocks locally
  const [editedStocks, setEditedStocks] = useState({});

  const fetchInventoryAndProducts = async () => {
    setLoading(true);
    try {
      const [inventoryRes, productsRes] = await Promise.all([
        api.get('/api/inventory/'),
        api.get('/api/products/')
      ]);

      setInventoryList(inventoryRes.data);

      // Create a fast lookup map for product details by ID
      const map = {};
      productsRes.data.forEach(p => {
        map[p.id] = p;
      });
      setProductsMap(map);

      // Initialize edited stocks state
      const initialEdited = {};
      inventoryRes.data.forEach(item => {
        initialEdited[item.product_id] = item.available_stock;
      });
      setEditedStocks(initialEdited);

    } catch (error) {
      console.error("Failed to load inventory:", error);
      toast.error("Failed to fetch inventory dataset.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryAndProducts();
  }, []);

  const handleStockChange = (productId, value) => {
    const parsed = parseInt(value, 10);
    setEditedStocks(prev => ({
      ...prev,
      [productId]: isNaN(parsed) ? 0 : parsed
    }));
  };

  const handleSaveStock = async (productId) => {
    const stockVal = editedStocks[productId];
    if (stockVal === undefined || stockVal < 0) {
      toast.error("Invalid stock quantity.");
      return;
    }

    setUpdatingId(productId);
    try {
      await api.put(`/api/inventory/${productId}`, {
        available_stock: stockVal
      });
      toast.success("Stock level updated successfully!");
      // Reload inventory list
      const inventoryRes = await api.get('/api/inventory/');
      setInventoryList(inventoryRes.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to save stock adjustment.");
    } finally {
      setUpdatingId(null);
    }
  };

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
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Boxes className="h-8 w-8 text-primary-600" />
              Inventory Control
            </h1>
            <p className="text-slate-500 text-sm mt-1">Review warehouse supplies and restock groceries.</p>
          </div>
          <button
            onClick={fetchInventoryAndProducts}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            Refresh Warehouse
          </button>
        </div>

        {/* Inventory Table Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                <tr>
                  <th className="px-6 py-3.5">Product Details</th>
                  <th className="px-6 py-3.5 text-center">Reference ID</th>
                  <th className="px-6 py-3.5 text-right">Last Sync Update</th>
                  <th className="px-6 py-3.5 text-center">Safety Status</th>
                  <th className="px-6 py-3.5 text-center">Adjust Stock Levels</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {inventoryList.map((item) => {
                  const product = productsMap[item.product_id];
                  const editedVal = editedStocks[item.product_id] ?? item.available_stock;
                  const isLow = item.available_stock <= 5;
                  const isChanged = editedVal !== item.available_stock;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      {/* Name & details */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Package className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <span className="font-bold text-slate-900 block leading-tight">{product?.name || `Product #${item.product_id}`}</span>
                            <span className="text-xs text-slate-400 font-semibold uppercase mt-0.5 block">Price: ₹{product?.price?.toFixed(2) || '0.00'}</span>
                          </div>
                        </div>
                      </td>

                      {/* Product ID */}
                      <td className="px-6 py-4 text-center text-xs font-bold text-slate-400">
                        PID-00{item.product_id}
                      </td>

                      {/* Updated Date */}
                      <td className="px-6 py-4 text-right text-xs text-slate-500 font-semibold">
                        {new Date(item.updated_at).toLocaleString()}
                      </td>

                      {/* Safety Alert Badge */}
                      <td className="px-6 py-4 text-center">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider uppercase bg-red-55 px-2 py-0.5 rounded-full text-red-700 bg-red-100">
                            <AlertTriangle className="h-3 w-3" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider uppercase bg-green-55 px-2 py-0.5 rounded-full text-green-700 bg-green-100">
                            <CheckCircle className="h-3 w-3" /> Safe Level
                          </span>
                        )}
                      </td>

                      {/* Inline Stock quantity restock edit */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={editedVal}
                            onChange={(e) => handleStockChange(item.product_id, e.target.value)}
                            className="w-20 rounded-xl border border-slate-200 px-3 py-1.5 text-center text-sm outline-none focus:border-primary-500 bg-slate-50 font-extrabold text-slate-800"
                          />
                          <button
                            onClick={() => handleSaveStock(item.product_id)}
                            disabled={updatingId === item.product_id || !isChanged}
                            className={`p-2 rounded-xl transition-all ${
                              isChanged 
                                ? 'bg-primary-600 text-white shadow-sm hover:bg-primary-700' 
                                : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                            }`}
                            title="Save Changes"
                          >
                            {updatingId === item.product_id ? (
                              <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InventoryManagement;
