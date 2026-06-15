import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import api, { getImageUrl } from '../services/api';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';

const CATEGORY_ICONS = ['\ud83e\udd66', '\ud83c\udf4e', '\ud83e\udd5b', '\ud83e\udd55', '\ud83c\udf5e', '\ud83e\uddc0', '\ud83c\udf57', '\ud83d\udc1f', '\ud83e\udd5a', '\ud83c\udf4b', '\ud83e\uddc5', '\ud83e\uded0'];
const getProductEmoji = (id) => CATEGORY_ICONS[(id || 0) % CATEGORY_ICONS.length];

const ProductImage = ({ src, alt, productId, className }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => { setFailed(!src); }, [src]);
  if (!failed && src) {
    return <img src={getImageUrl(src)} alt={alt} className={className} onError={() => setFailed(true)} />;
  }
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-slate-50">
      <span className="text-4xl select-none">{getProductEmoji(productId)}</span>
    </div>
  );
};

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { fetchCart } = useCart();
  const navigate = useNavigate();

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/wishlist/');
      setWishlist(response.data);
    } catch (error) {
      toast.error("Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      await api.delete(`/api/wishlist/${productId}`);
      setWishlist(prev => prev.filter(item => item.product_id !== productId));
      toast.success("Removed from wishlist");
    } catch (error) {
      toast.error("Failed to remove item.");
    }
  };

  const handleMoveToCart = async (productId) => {
    try {
      await api.post(`/api/wishlist/${productId}/move-to-cart`);
      setWishlist(prev => prev.filter(item => item.product_id !== productId));
      fetchCart();
      toast.success("Moved to cart!");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to move to cart.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 flex items-center gap-3">
          <Heart className="h-8 w-8 text-red-500 fill-red-100" />
          My Wishlist
        </h1>
        <p className="mt-2 text-slate-500">Save your favorite groceries for later.</p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <Heart className="h-16 w-16 text-slate-200 mb-4" />
          <h3 className="font-display text-lg font-bold text-slate-800">Your wishlist is empty</h3>
          <p className="mt-1 text-slate-500 text-sm max-w-xs mb-6">Start saving your favorite products to easily find them later.</p>
          <Link to="/" className="rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white hover:bg-primary-700 transition-colors">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-700 font-bold">
                <tr>
                  <th scope="col" className="px-6 py-4 rounded-tl-3xl">Product</th>
                  <th scope="col" className="px-6 py-4">Price</th>
                  <th scope="col" className="px-6 py-4">Stock Status</th>
                  <th scope="col" className="px-6 py-4 text-right rounded-tr-3xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wishlist.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                          <ProductImage 
                            src={item.product.image} 
                            alt={item.product.name} 
                            productId={item.product.id}
                            className="h-full w-full object-cover" 
                          />
                        </div>
                        <div>
                          <Link to={`/products/${item.product.id}`} className="font-bold text-slate-900 hover:text-primary-600">
                            {item.product.name}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5">Added {new Date(item.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      ₹{item.product.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      {item.product.stock_quantity > 0 ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">In Stock</span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">Out of Stock</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleRemove(item.product.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Remove from wishlist"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => handleMoveToCart(item.product.id)}
                          disabled={item.product.stock_quantity <= 0}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 text-white font-semibold text-xs shadow-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          Move to Cart
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
