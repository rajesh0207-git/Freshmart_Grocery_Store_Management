import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api, { getImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, ShoppingCart, ShoppingBag, Eye, Star, Leaf, Heart, Sparkles, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { recommendationService } from '../services/recommendationService';
import ProductCard from '../components/ProductCard';


const ProductListing = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');
  
  // Advanced Filter states
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountOnly, setDiscountOnly] = useState(false);

  // Suggestions state
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounced search query & prices to prevent over-fetching
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [debouncedMinPrice, setDebouncedMinPrice] = useState('');
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState('');
  
  const [popularProducts, setPopularProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories/');
      setCategories(response.data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearchQuery) params.search = debouncedSearchQuery;
      if (selectedCategory) params.category_id = selectedCategory;
      if (debouncedMinPrice) params.min_price = parseFloat(debouncedMinPrice);
      if (debouncedMaxPrice) params.max_price = parseFloat(debouncedMaxPrice);
      if (minRating !== '' && minRating !== null) params.min_rating = Number(minRating);
      if (inStockOnly) params.in_stock = true;
      if (discountOnly) params.is_discounted = true;

      // Map local sorting to backend parameters
      if (sortBy === 'price-asc') params.sort_by = 'price_asc';
      else if (sortBy === 'price-desc') params.sort_by = 'price_desc';
      else if (sortBy === 'newest') params.sort_by = 'newest';
      else if (sortBy === 'rating-desc') params.sort_by = 'rating_desc';

      const response = await api.get('/api/products/search', { params });
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to load products:", error);
      toast.error("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  // Debouncing handlers
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedMinPrice(minPrice);
    }, 400);
    return () => clearTimeout(handler);
  }, [minPrice]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedMaxPrice(maxPrice);
    }, 400);
    return () => clearTimeout(handler);
  }, [maxPrice]);

  useEffect(() => {
    fetchCategories();
    
    // Fetch Popular
    recommendationService.getPopularProducts(4)
      .then(res => setPopularProducts(res))
      .catch(e => console.error(e));

    if (user) {
      api.get('/api/wishlist/')
         .then(res => setWishlistIds(new Set(res.data.map(item => item.product_id))))
         .catch(e => console.error(e));
         
      // Fetch Personalized Recommendations
      recommendationService.getPersonalizedRecommendations(4)
        .then(res => setRecommendedProducts(res))
        .catch(e => console.error(e));
    }
  }, [user]);

  // Real-time suggestions fetching
  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const fetchSuggestions = async () => {
        try {
          const response = await api.get('/api/products/search', {
            params: { search: searchQuery }
          });
          const uniqueSuggestions = [];
          const seen = new Set();
          response.data.forEach(prod => {
            if (!seen.has(prod.name.toLowerCase())) {
              seen.add(prod.name.toLowerCase());
              uniqueSuggestions.push({ type: 'product', text: prod.name, id: prod.id });
            }
            if (prod.brand && !seen.has(prod.brand.toLowerCase())) {
              seen.add(prod.brand.toLowerCase());
              uniqueSuggestions.push({ type: 'brand', text: prod.brand });
            }
          });
          setSuggestions(uniqueSuggestions.slice(0, 6));
          setShowSuggestions(true);
        } catch (e) {
          console.error("Failed to fetch suggestions:", e);
        }
      };
      const timer = setTimeout(fetchSuggestions, 150);
      return () => clearTimeout(timer);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  // Click outside listener for suggestions
  useEffect(() => {
    const handleOutsideClick = () => {
      setShowSuggestions(false);
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const toggleWishlist = async (productId, e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to save items to your wishlist");
      return;
    }
    try {
      if (wishlistIds.has(productId)) {
        await api.delete(`/api/wishlist/${productId}`);
        setWishlistIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
        toast.success("Removed from wishlist");
      } else {
        await api.post('/api/wishlist/', { product_id: productId });
        setWishlistIds(prev => new Set(prev).add(productId));
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, debouncedSearchQuery, debouncedMinPrice, debouncedMaxPrice, minRating, inStockOnly, discountOnly, sortBy]);

  // Sort helper (local fallbacks for name sorting)
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });



  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Welcome banner */}
      <div className="relative mb-10 overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 to-primary-600 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
            Fresh Grocery Delivered
          </h1>
          <p className="mt-4 max-w-lg text-lg text-emerald-100">
            Discover fresh organic fruits, vegetables, dairy, and grocery items sourced directly from local farms.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-12 translate-y-12">
          <ShoppingBag className="h-96 w-96" />
        </div>
      </div>

      {/* Recommendations Sections (Only show if not searching/filtering) */}
      {!searchQuery && !selectedCategory && (
        <div className="mb-12 space-y-10">
          {/* Personalized Recommendations */}
          {user && recommendedProducts.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-amber-500" />
                Recommended for You
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {recommendedProducts.map(product => (
                  <ProductCard key={`rec-${product.id}`} product={product} wishlistIds={wishlistIds} setWishlistIds={setWishlistIds} />
                ))}
              </div>
            </div>
          )}

          {/* Popular Products */}
          {popularProducts.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-800 flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-primary-500" />
                Trending Products
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {popularProducts.map(product => (
                  <ProductCard key={`pop-${product.id}`} product={product} wishlistIds={wishlistIds} setWishlistIds={setWishlistIds} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters & Search Row */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        {/* Search Input with Real-time Suggestions */}
        <div className="relative md:col-span-2" onClick={(e) => e.stopPropagation()}>
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Search groceries (e.g. Apple, Milk, Bread)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            className="w-full rounded-2xl border border-slate-200 pl-10 pr-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white transition-all shadow-sm"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-slate-100 bg-white/95 backdrop-blur-md p-2 shadow-xl">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSearchQuery(sug.text);
                    setShowSuggestions(false);
                  }}
                  className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Search className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="font-medium text-slate-800">{sug.text}</span>
                    {sug.type === 'brand' && (
                      <span className="ml-2 text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">Brand</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sort select */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white transition-all shadow-sm appearance-none cursor-pointer"
          >
            <option value="name-asc">Sort by Name (A-Z)</option>
            <option value="name-desc">Sort by Name (Z-A)</option>
            <option value="price-asc">Sort by Price (Low to High)</option>
            <option value="price-desc">Sort by Price (High to Low)</option>
            <option value="rating-desc">Sort by Rating (High to Low)</option>
            <option value="newest">Sort by Newest</option>
          </select>
        </div>
      </div>

      {/* Main Catalog Section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Category List & Smart Filter Left Panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-1 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm space-y-6 scrollbar-thin scrollbar-thumb-slate-200" style={{ scrollbarWidth: 'thin' }}>
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
                <Filter className="h-4.5 w-4.5 text-emerald-600" />
                Smart Filters
              </h3>
              
              {/* Category Filter */}
              <div className="mb-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Categories</h4>
                <div className="flex flex-wrap lg:flex-col gap-1.5">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition-all ${
                      selectedCategory === null
                        ? 'bg-emerald-50 text-emerald-700 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>All Categories</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition-all ${
                        selectedCategory === cat.id
                          ? 'bg-emerald-50 text-emerald-700 font-bold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>{cat.category_name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="border-t border-slate-100 pt-5 mb-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Price Range</h4>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-xs text-slate-400">₹</span>
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 pl-6 pr-2.5 py-2 text-xs outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white"
                    />
                  </div>
                  <span className="text-slate-400 text-xs">-</span>
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-xs text-slate-400">₹</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 pl-6 pr-2.5 py-2 text-xs outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Average Rating Filter */}
              <div className="border-t border-slate-100 pt-5 mb-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Minimum Rating</h4>
                <div className="space-y-1">
                  {[4, 3, 2, 1].map((stars) => {
                    const isActive = Number(minRating) === stars;
                    return (
                      <button
                        key={stars}
                        onClick={() => setMinRating(isActive ? '' : stars)}
                        className={`flex items-center justify-between gap-2 w-full text-left rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-amber-50 text-amber-700 font-semibold ring-1 ring-amber-200'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < stars
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'fill-slate-200 text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span>& Up</span>
                        </div>
                        {isActive && (
                          <span className="text-[10px] bg-amber-400 text-white rounded-full px-1.5 py-0.5 font-bold">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability & Deals Toggles */}
              <div className="border-t border-slate-100 pt-5 mb-6 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Availability & Deals</h4>
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-slate-600">In Stock Only</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={discountOnly}
                    onChange={(e) => setDiscountOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-slate-600">On Sale / Discounts</span>
                </label>
              </div>

              {/* Reset Button */}
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setMinPrice('');
                  setMaxPrice('');
                  setMinRating('');
                  setInStockOnly(false);
                  setDiscountOnly(false);
                  setSearchQuery('');
                }}
                className="w-full mt-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 text-xs font-semibold transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        </div>

        {/* Product Catalog Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 bg-white rounded-3xl border border-slate-100">
              <ShoppingBag className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="font-display text-lg font-bold text-slate-800">No products found</h3>
              <p className="mt-1 text-slate-500 text-sm max-w-xs">We couldn't find any groceries matching your search filters.</p>
              {(searchQuery || selectedCategory || minPrice || maxPrice || minRating || inStockOnly || discountOnly) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory(null);
                    setMinPrice('');
                    setMaxPrice('');
                    setMinRating('');
                    setInStockOnly(false);
                    setDiscountOnly(false);
                  }}
                  className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sortedProducts.map((product) => (
                <ProductCard key={`cat-${product.id}`} product={product} wishlistIds={wishlistIds} setWishlistIds={setWishlistIds} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListing;
