import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Eye, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api, { getImageUrl } from '../services/api';
import toast from 'react-hot-toast';

const CATEGORY_ICONS = ['🥦', '🍎', '🥛', '🥕', '🍞', '🧀', '🍗', '🐟', '🥚', '🍋', '🧅', '🫐'];
const getProductEmoji = (id) => CATEGORY_ICONS[(id || 0) % CATEGORY_ICONS.length];

const ProductImage = ({ src, alt, productId, className }) => {
  const [imgSrc, setImgSrc] = useState(src || null);
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setImgSrc(src || null);
    setFailed(!src);
  }, [src]);

  if (!failed && imgSrc) {
    return (
      <img
        src={getImageUrl(imgSrc)}
        alt={alt}
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-1">
      <span className="text-5xl select-none">{getProductEmoji(productId)}</span>
      <span className="text-xs text-slate-400 font-medium">No Image</span>
    </div>
  );
};

const ProductCard = ({ product, wishlistIds, setWishlistIds }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to save items to your wishlist");
      return;
    }
    try {
      if (wishlistIds && wishlistIds.has(product.id)) {
        await api.delete(`/api/wishlist/${product.id}`);
        setWishlistIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(product.id);
          return newSet;
        });
        toast.success("Removed from wishlist");
      } else {
        await api.post('/api/wishlist/', { product_id: product.id });
        if(setWishlistIds) {
          setWishlistIds(prev => new Set(prev).add(product.id));
        }
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    }
  };

  const getStockBadge = (qty) => {
    if (qty <= 0) return <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Out of Stock</span>;
    if (qty <= 5) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">Only {qty} Left</span>;
    return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">In Stock</span>;
  };

  const hasDiscount = product.is_discounted && product.discount_percent > 0;
  const finalPrice = hasDiscount ? product.price * (1 - product.discount_percent / 100) : product.price;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm hover:shadow-md hover:border-slate-200 transition-all h-full"
    >
      <div>
        <div className="relative mb-4 flex h-40 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-50 to-emerald-50">
          <ProductImage
            src={product.image}
            alt={product.name}
            productId={product.id}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
          
          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white z-10 shadow-sm">
              {product.discount_percent}% OFF
            </span>
          )}

          <div className="absolute right-2 top-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={toggleWishlist}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm transition-colors hover:bg-slate-50"
              title="Wishlist"
            >
              <Heart className={`h-4.5 w-4.5 ${wishlistIds && wishlistIds.has(product.id) ? 'fill-red-500 text-red-500' : 'text-slate-600'}`} />
            </button>
            <Link
              to={`/products/${product.id}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm hover:text-primary-600 hover:bg-slate-50 transition-colors"
              title="View Details"
            >
              <Eye className="h-4.5 w-4.5" />
            </Link>
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between">
          {getStockBadge(product.stock_quantity)}
        </div>

        <Link to={`/products/${product.id}`} className="block">
          {product.brand && (
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block mb-0.5">
              {product.brand}
            </span>
          )}
          <h4 className="font-display font-bold text-slate-800 group-hover:text-primary-600 transition-colors leading-tight mb-1 truncate">
            {product.name}
          </h4>
        </Link>
        <p className="line-clamp-2 text-xs text-slate-500 mb-3">
          {product.description || "Fresh grocery item selected for quality and taste."}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
        <div>
          <span className="text-xs text-slate-400 font-semibold block">Price</span>
          {hasDiscount ? (
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold text-red-600">₹{finalPrice.toFixed(2)}</span>
              <span className="text-xs text-slate-400 line-through">₹{product.price.toFixed(2)}</span>
            </div>
          ) : (
            <span className="text-lg font-extrabold text-slate-900">₹{(product.price || 0).toFixed(2)}</span>
          )}
        </div>
        
        <button
          onClick={() => addToCart(product.id, 1)}
          disabled={product.stock_quantity <= 0}
          className="flex h-9 items-center justify-center rounded-xl bg-primary-600 px-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all gap-1.5"
        >
          <ShoppingCart className="h-4 w-4" />
          Add
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
