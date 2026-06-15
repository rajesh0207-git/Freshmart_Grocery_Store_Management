import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api, { getImageUrl } from '../services/api';
import { ShoppingBag, ArrowLeft, Plus, Minus, ShoppingCart, Star, MessageSquare, Heart, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { recommendationService } from '../services/recommendationService';
import ProductCard from '../components/ProductCard';

const CATEGORY_ICONS = ['\ud83e\udd66', '\ud83c\udf4e', '\ud83e\udd5b', '\ud83e\udd55', '\ud83c\udf5e', '\ud83e\uddc0', '\ud83c\udf57', '\ud83d\udc1f', '\ud83e\udd5a', '\ud83c\udf4b', '\ud83e\uddc5', '\ud83e\uded0'];
const getProductEmoji = (id) => CATEGORY_ICONS[(id || 0) % CATEGORY_ICONS.length];

const ProductImage = ({ src, alt, productId }) => {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (!failed && src) {
    return (
      <img
        src={getImageUrl(src)}
        alt={alt}
        className="h-full object-contain rounded-xl max-h-80"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <span className="text-8xl select-none">{getProductEmoji(productId)}</span>
      <span className="text-sm text-slate-400 font-semibold">No product image available</span>
    </div>
  );
};

const ProductDetails = () => {
  const { productId } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  const [quantity, setQuantity] = useState(1);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewTextInput, setReviewTextInput] = useState('');
  
  const [fbtProducts, setFbtProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());

  const fetchProductData = async () => {
    setLoading(true);
    try {
      // Parallel fetching
      const [productRes, reviewsRes, avgRes] = await Promise.all([
        api.get(`/api/products/${productId}`),
        api.get(`/api/reviews/product/${productId}`),
        api.get(`/api/reviews/average/${productId}`)
      ]);
      
      setProduct(productRes.data);
      setReviews(reviewsRes.data);
      setAvgRating(avgRes.data.average_rating || 0);

      // Check if wishlisted (only if logged in)
      if (user) {
        try {
          const wishlistRes = await api.get('/api/wishlist/');
          setWishlistIds(new Set(wishlistRes.data.map(item => item.product_id)));
          setIsWishlisted(wishlistRes.data.some(item => item.product_id === parseInt(productId)));
        } catch(e) {}
      }
      
      // Fetch Frequently bought together
      try {
        const fbtRes = await recommendationService.getFrequentlyBoughtTogether(productId, 4);
        setFbtProducts(fbtRes);
      } catch(e) {
        console.error("Failed to load FBT", e);
      }
    } catch (error) {
      console.error("Failed to load product details:", error);
      toast.error("Failed to load product details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData();
  }, [productId, user]);

  const handleIncrement = () => {
    if (quantity < (product?.stock_quantity || 100)) {
      setQuantity(prev => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = async () => {
    const success = await addToCart(product.id, quantity);
    if (success) {
      toast.success(`${quantity} ${product.name}(s) added to cart.`);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTextInput.trim()) {
      toast.error("Please enter review comments.");
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/api/reviews/${productId}`, {
        rating: ratingInput,
        review_text: reviewTextInput
      });
      toast.success("Review submitted successfully!");
      setReviewTextInput('');
      setRatingInput(5);
      // Reload reviews
      const [reviewsRes, avgRes] = await Promise.all([
        api.get(`/api/reviews/product/${productId}`),
        api.get(`/api/reviews/average/${productId}`)
      ]);
      setReviews(reviewsRes.data);
      setAvgRating(avgRes.data.average_rating || 0);
    } catch (error) {
      const message = error.response?.data?.detail || "You have already reviewed this product or failed to submit.";
      toast.error(message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast.error("Please log in to save items to your wishlist");
      return;
    }
    try {
      if (isWishlisted) {
        await api.delete(`/api/wishlist/${productId}`);
        setWishlistIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
        toast.success("Removed from wishlist");
      } else {
        await api.post('/api/wishlist/', { product_id: productId });
        setIsWishlisted(true);
        setWishlistIds(prev => new Set(prev).add(productId));
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800 font-display">Product Not Found</h2>
        <p className="text-slate-500 mt-2">The grocery item you are looking for does not exist.</p>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
          <ArrowLeft className="h-4 w-4" /> Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Shop Listing
      </Link>

      {/* Details layout */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-100 mb-12">
        {/* Product Image Panel */}
        <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50 p-8 h-96 overflow-hidden">
          <ProductImage src={product.image} alt={product.name} productId={product.id} />
        </div>

        {/* Product Meta Info Panel */}
        <div className="flex flex-col justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 leading-tight mb-2">
              {product.name}
            </h1>
            
            {/* Rating summary */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4.5 w-4.5 fill-current ${
                      i < Math.round(avgRating) ? 'text-amber-500' : 'text-slate-200'
                    }`} 
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-700">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-slate-400">({reviews.length} customer reviews)</span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <span className="text-2xl font-black text-slate-900">₹{product.price.toFixed(2)}</span>
            </div>

            {/* Description */}
            <div className="border-t border-slate-100 pt-6 mb-6">
              <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {product.description || "Indulge in our carefully selected FreshMart items, sourced directly from local trusted partners. High freshness and top-tier culinary grade guaranteed for your household kitchen."}
              </p>
            </div>

            {/* Stock status badge */}
            <div className="mb-6 flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-500">Availability:</span>
              {product.stock_quantity > 0 ? (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                  {product.stock_quantity} Units Available in Stock
                </span>
              ) : (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Quantity selector & Add to Cart */}
          <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="flex items-center justify-between border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 self-start sm:self-auto">
              <button 
                onClick={handleDecrement}
                disabled={product.stock_quantity <= 0 || quantity <= 1}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-200 disabled:opacity-30"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-extrabold text-slate-800">{quantity}</span>
              <button 
                onClick={handleIncrement}
                disabled={product.stock_quantity <= 0 || quantity >= product.stock_quantity}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-200 disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={toggleWishlist}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${isWishlisted ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-slate-200 text-slate-400 hover:text-red-500'} transition-colors`}
              title="Toggle Wishlist"
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500' : ''}`} />
            </button>

            <button
              onClick={handleAddToCart}
              disabled={product.stock_quantity <= 0}
              className="flex-1 flex justify-center items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-primary-100 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ShoppingCart className="h-5 w-5" />
              Add to Shopping Cart
            </button>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {fbtProducts.length > 0 && (
        <div className="mb-12">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
            <LinkIcon className="h-5 w-5 text-indigo-500" />
            Frequently Bought Together
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {fbtProducts.map(product => (
              <ProductCard key={`fbt-${product.id}`} product={product} wishlistIds={wishlistIds} setWishlistIds={setWishlistIds} />
            ))}
          </div>
        </div>
      )}

      {/* Review list & Write review form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Review list */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary-600" />
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400">
              No reviews yet for this product. Be the first to review it!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-semibold text-slate-800 text-sm block">{rev.user?.username || `User ID: ${rev.user_id}`}</span>
                      <div className="flex items-center text-amber-500 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-3.5 w-3.5 fill-current ${
                              i < rev.rating ? 'text-amber-500' : 'text-slate-200'
                            }`} 
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-slate-400">{new Date(rev.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 text-sm">{rev.review_text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add review form panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm sticky top-24">
            <h3 className="font-display text-md font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Write a Review
            </h3>
            {user ? (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Star rating selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className="text-amber-400 hover:scale-110 transition-transform"
                      >
                        <Star 
                          className={`h-7 w-7 fill-current ${
                            star <= ratingInput ? 'text-amber-500' : 'text-slate-200'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Text */}
                <div>
                  <label htmlFor="comments" className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Review Text
                  </label>
                  <textarea
                    id="comments"
                    rows={4}
                    value={reviewTextInput}
                    onChange={(e) => setReviewTextInput(e.target.value)}
                    placeholder="Tell us what you think about this grocery product..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 bg-white transition-all shadow-sm"
                  ></textarea>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full flex justify-center items-center rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-all disabled:opacity-50"
                >
                  {submittingReview ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    'Submit Review'
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-slate-500 mb-4">You must be logged in to leave reviews.</p>
                <Link to="/login" className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                  Log In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
