import React, { useState, useEffect } from 'react';
import api, { getImageUrl } from '../services/api';
import Sidebar from '../components/Sidebar';
import { useForm, useWatch } from 'react-hook-form';
import { Package, Plus, Edit2, Trash2, FolderPlus, Save, X, RefreshCw, Image as ImageIcon, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_ICONS = ['\ud83e\udd66', '\ud83c\udf4e', '\ud83e\udd5b', '\ud83e\udd55', '\ud83c\udf5e', '\ud83e\uddc0', '\ud83c\udf57', '\ud83d\udc1f', '\ud83e\udd5a', '\ud83c\udf4b', '\ud83e\uddc5', '\ud83e\uded0'];
const getEmoji = (id) => CATEGORY_ICONS[(id || 0) % CATEGORY_ICONS.length];

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals / forms toggles
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      category_id: '',
      image: '',
      brand: '',
      is_discounted: false,
      discount_percent: '0'
    }
  });

  // Watch fields for live state
  const watchedImage = useWatch({ control, name: 'image' });
  const watchedIsDiscounted = useWatch({ control, name: 'is_discounted' });

  const {
    register: registerCat,
    handleSubmit: handleSubmitCat,
    reset: resetCat,
    formState: { errors: catErrors }
  } = useForm({
    defaultValues: {
      catName: ''
    }
  });

  const fetchCatalogData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/api/products/'),
        api.get('/api/categories/')
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error("Failed to load catalog data:", error);
      toast.error("Failed to retrieve products or categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    reset({
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      category_id: categories[0]?.id || '',
      image: '',
      brand: '',
      is_discounted: false,
      discount_percent: '0'
    });
    setShowProductModal(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setValue('name', product.name);
    setValue('description', product.description || '');
    setValue('price', product.price);
    setValue('stock_quantity', product.stock_quantity);
    setValue('category_id', product.category_id);
    setValue('image', product.image || '');
    setValue('brand', product.brand || '');
    setValue('is_discounted', product.is_discounted || false);
    setValue('discount_percent', product.discount_percent || 0);
    setShowProductModal(true);
  };

  const onSubmitProduct = async (data) => {
    const payload = {
      name: data.name,
      description: data.description || null,
      price: parseFloat(data.price),
      stock_quantity: parseInt(data.stock_quantity, 10),
      category_id: parseInt(data.category_id, 10),
      image: data.image || null,
      brand: data.brand || null,
      is_discounted: data.is_discounted || false,
      discount_percent: data.is_discounted ? parseFloat(data.discount_percent || 0) : 0
    };

    try {
      if (editingProduct) {
        // Edit product
        await api.put(`/api/products/${editingProduct.id}`, payload);
        toast.success("Product updated successfully!");
      } else {
        // Add product
        await api.post('/api/products/', payload);
        toast.success("Product added successfully!");
      }
      setShowProductModal(false);
      fetchCatalogData();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Action failed.");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/api/products/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // response.data.url is e.g. "/static/images/products/xxx.jpg"
      setValue('image', response.data.url);
      toast.success("Image uploaded!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };



  const onSubmitCategory = async (data) => {
    try {
      await api.post('/api/categories/', { category_name: data.catName });
      toast.success("Category created successfully!");
      setShowCategoryModal(false);
      resetCat();
      fetchCatalogData();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Category creation failed.");
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/api/products/${productId}`);
      toast.success("Product deleted successfully.");
      fetchCatalogData();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Delete operation failed.");
    }
  };

  if (loading && products.length === 0) {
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
              <Package className="h-8 w-8 text-primary-600" />
              Product Catalog
            </h1>
            <p className="text-slate-500 text-sm mt-1">Manage grocery categories and catalog files.</p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCategoryModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
            >
              <FolderPlus className="h-4 w-4" />
              New Category
            </button>
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>
        </div>

        {/* Product List Grid */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                <tr>
                  <th className="px-6 py-3.5">Product</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5 text-right">Price</th>
                  <th className="px-6 py-3.5 text-right">Stock</th>
                  <th className="px-6 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {products.map((p) => {
                  const cat = categories.find(c => c.id === p.category_id);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      {/* Product Name with thumbnail */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-50 to-emerald-50 border border-slate-100">
                            {p.image ? (
                              <img
                                src={getImageUrl(p.image)}
                                alt={p.name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <span
                              className="text-xl items-center justify-center"
                              style={{ display: p.image ? 'none' : 'flex' }}
                            >
                              {getEmoji(p.id)}
                            </span>
                          </div>
                          <span className="font-bold text-slate-900">{p.name}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                        {cat?.category_name || `Cat ID: ${p.category_id}`}
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 text-right font-bold text-slate-800">
                        ₹{p.price.toFixed(2)}
                      </td>

                      {/* Stock quantity */}
                      <td className="px-6 py-4 text-right text-xs font-bold text-slate-600">
                        {p.stock_quantity} Units
                      </td>

                      {/* Action buttons */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-2 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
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

        {/* --- MODAL: Add/Edit Product --- */}
        {showProductModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
              <div className="bg-slate-900 p-6 text-white flex justify-between items-center flex-shrink-0">
                <h3 className="font-display text-md font-bold">
                  {editingProduct ? "Edit Product Details" : "Add New Product"}
                </h3>
                <button onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmitProduct)} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {/* Live image preview banner */}
                  {watchedImage && (
                    <div className="w-full h-36 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50 border border-slate-100 flex items-center justify-center relative">
                      <img
                        src={getImageUrl(watchedImage)}
                        alt="Preview"
                        className="h-full object-contain max-h-32"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      <button 
                        type="button"
                        onClick={() => setValue('image', '')}
                        className="absolute top-2 right-2 p-1.5 bg-white/80 hover:bg-red-50 hover:text-red-500 rounded-full text-slate-500 shadow-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Name</label>
                      <input
                        type="text"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50"
                        {...register("name", { required: "Name is required" })}
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                      <textarea
                        rows={2}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50"
                        {...register("description")}
                      ></textarea>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50"
                        {...register("price", { required: "Price is required" })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stock Quantity</label>
                      <input
                        type="number"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50"
                        {...register("stock_quantity", { required: "Stock quantity is required" })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                      <select
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50 text-slate-800 font-semibold"
                        {...register("category_id")}
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.id} className="text-slate-850 bg-white">
                            {c.category_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Image</label>
                      <div className="flex items-center gap-3">
                        <label className={`flex-1 flex justify-center items-center gap-2 rounded-xl border border-dashed px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                          uploadingImage ? 'bg-slate-50 border-slate-300 text-slate-400' : 'bg-primary-50 border-primary-200 text-primary-700 hover:bg-primary-100'
                        }`}>
                          {uploadingImage ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <UploadCloud className="h-4.5 w-4.5" />
                          )}
                          {uploadingImage ? 'Uploading...' : 'Upload Image'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageUpload}
                            disabled={uploadingImage}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Brand and Discount Fields */}
                    <div className="col-span-2 grid grid-cols-3 gap-4 border-t border-b border-slate-100 py-4 my-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Brand</label>
                        <input
                          type="text"
                          placeholder="e.g. FreshCo"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50 font-medium"
                          {...register("brand")}
                        />
                      </div>
                      
                      <div className="flex flex-col justify-center">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Discount Status</label>
                        <label className="flex items-center gap-2 cursor-pointer mt-1.5">
                          <input
                            type="checkbox"
                            className="h-4.5 w-4.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                            {...register("is_discounted")}
                          />
                          <span className="text-xs font-semibold text-slate-600">On Sale</span>
                        </label>
                      </div>

                      {watchedIsDiscounted && (
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Discount %</label>
                          <input
                            type="number"
                            placeholder="10"
                            min="0"
                            max="100"
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500 bg-slate-50 font-medium"
                            {...register("discount_percent")}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4 pb-6 px-6 border-t border-slate-100 flex items-center justify-end gap-2 flex-shrink-0 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex justify-center items-center gap-1.5 rounded-xl bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 shadow-md shadow-primary-200"
                  >
                    <Save className="h-4 w-4" />
                    Save Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* --- MODAL: Add Category --- */}
        {showCategoryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="bg-slate-900 p-5 text-white flex justify-between items-center">
                <h3 className="font-display text-sm font-bold">New Category</h3>
                <button onClick={() => setShowCategoryModal(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitCat(onSubmitCategory)} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Fruits, Beverages"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 bg-slate-50"
                    {...registerCat("catName", { required: "Name is required" })}
                  />
                  {catErrors.catName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{catErrors.catName.message}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700 shadow-md"
                  >
                    Create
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

export default AdminProducts;
