import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { getImageUrl } from '../services/api';

const CATEGORY_ICONS = ['🥦', '🍎', '🥛', '🥕', '🍞', '🧀', '🍗', '🐟', '🥚', '🍋', '🧅', '🫐'];
const getEmoji = (id) => CATEGORY_ICONS[(id || 0) % CATEGORY_ICONS.length];

const CartItemImage = ({ src, productId, name }) => {
  const [failed, setFailed] = useState(!src);

  if (!failed && src) {
    return (
      <img
        src={getImageUrl(src)}
        alt={name}
        className="h-full w-full object-cover rounded-xl"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className="text-3xl select-none">{getEmoji(productId)}</span>
  );
};

const Cart = () => {
  const { cart, loading, updateCartQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  // Backend returns items with: item_id, product_id, product_name, price, quantity, subtotal, image
  const items = cart.items || [];

  const handleQtyChange = (itemId, currentQty, increment) => {
    const newQty = currentQty + (increment ? 1 : -1);
    updateCartQuantity(itemId, newQty);
  };

  const deliveryFee = items.length > 0 ? 5.99 : 0;
  const subtotal = cart.total_amount || 0;
  const tax = subtotal * 0.08;
  const finalTotal = subtotal + deliveryFee + tax;

  if (loading && items.length === 0) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500 mt-1">
            {items.length === 0 ? 'Your cart is empty' : `${items.length} item${items.length !== 1 ? 's' : ''} in your cart`}
          </p>
        </div>
        <Link
          to="/"
          className="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 mb-5">
            <ShoppingBag className="h-10 w-10" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-800">Your cart is empty</h3>
          <p className="mt-2 text-slate-500 text-sm max-w-xs">
            Looks like you haven't added any fresh groceries yet. Browse our catalog to get started!
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition-colors shadow-md shadow-primary-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div
                key={item.item_id}
                className="flex items-center gap-4 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-all"
              >
                {/* Product Image */}
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-50 to-emerald-50 border border-slate-100 overflow-hidden">
                  <CartItemImage
                    src={item.image}
                    productId={item.product_id}
                    name={item.product_name}
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product_id}`}
                    className="font-display font-bold text-slate-800 text-sm sm:text-base truncate block hover:text-primary-600 transition-colors"
                  >
                    {item.product_name || `Product #${item.product_id}`}
                  </Link>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500 font-semibold">
                      ₹{Number(item.price || 0).toFixed(2)} each
                    </span>
                    {item.subtotal > 0 && (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <Tag className="h-3 w-3" />
                        ₹{Number(item.subtotal).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1.5 border border-slate-200 rounded-xl px-2 py-1.5 bg-slate-50">
                  <button
                    onClick={() => handleQtyChange(item.item_id, item.quantity, false)}
                    className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                    title="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold text-slate-800">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleQtyChange(item.item_id, item.quantity, true)}
                    className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                    title="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(item.item_id)}
                  className="p-2.5 rounded-xl text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors flex-shrink-0"
                  title="Remove from cart"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5 sticky top-24">
              <h2 className="font-display text-lg font-bold text-slate-800 border-b border-slate-100 pb-4">
                Order Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-slate-800">₹{deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Sales Tax (8%)</span>
                  <span className="font-bold text-slate-800">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center border-t border-slate-100 pt-4">
                  <span className="text-base font-bold text-slate-800">Total</span>
                  <span className="text-xl font-extrabold text-primary-600">₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full flex justify-center items-center gap-2 rounded-xl bg-primary-600 py-3.5 text-sm font-bold text-white shadow-md shadow-primary-200 hover:bg-primary-700 active:scale-95 transition-all"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="text-center">
                <Link
                  to="/"
                  className="text-xs font-semibold text-slate-400 hover:text-primary-600 transition-colors"
                >
                  ← Continue Shopping
                </Link>
              </div>

              {/* Trust badges */}
              <div className="border-t border-slate-100 pt-4 flex flex-col gap-2">
                <p className="text-xs text-slate-400 text-center font-medium">🔒 Secure Checkout · 🚚 Fast Delivery · ✅ Fresh Guarantee</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
