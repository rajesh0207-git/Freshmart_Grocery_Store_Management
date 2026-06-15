import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { deliverySlotService } from '../services/deliverySlotService';
import { ArrowLeft, CreditCard, ShoppingBag, MapPin, Truck, Tag, Check, X, Gift, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cart, clearCartState } = useCart();
  const navigate = useNavigate();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');

  // Rewards state
  const [pointsBalance, setPointsBalance] = useState(0);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);

  // Delivery Slots state
  const [deliverySlots, setDeliverySlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState(null);

  React.useEffect(() => {
    const fetchPoints = async () => {
      try {
        const res = await api.get('/api/rewards/balance');
        setPointsBalance(res.data.total_points);
      } catch (err) {
        console.error("Failed to fetch points balance", err);
      }
    };
    
    const fetchSlots = async () => {
      try {
        const data = await deliverySlotService.getSlots(true);
        setDeliverySlots(data);
      } catch (err) {
        console.error("Failed to fetch delivery slots", err);
      }
    };

    fetchPoints();
    fetchSlots();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      deliveryAddress: '',
      paymentMethod: 'COD'
    }
  });

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }
    
    setValidatingCoupon(true);
    setCouponError('');
    
    try {
      const response = await api.post('/api/coupons/apply', {
        coupon_code: couponCode.trim(),
        total_amount: cart.total_amount
      });
      
      setAppliedCoupon(response.data);
      toast.success("Coupon applied successfully!");
    } catch (error) {
      const message = error.response?.data?.detail || "Invalid or expired coupon.";
      setCouponError(message);
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const onSubmit = async (data) => {
    if (cart.items?.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    try {
      if (!selectedSlotId) {
        toast.error("Please select a delivery slot.");
        return;
      }

      // 1. Place order (converts active cart to order in DB)
      const payload = {
        redeem_points: pointsToRedeem,
        delivery_slot_id: selectedSlotId
      };
      if (appliedCoupon) {
        payload.coupon_code = appliedCoupon.coupon_code;
      }
      
      const orderResponse = await api.post('/api/orders/', payload);
      const { order_id, total_amount } = orderResponse.data;

      // 2. Clear frontend cart state
      clearCartState();
      
      toast.success("Order created! Proceeding to payment.");
      
      // 3. Navigate to Payment processing screen, passing variables in route state
      navigate('/payment', {
        state: {
          orderId: order_id,
          totalAmount: finalTotal,
          paymentMethod: data.paymentMethod,
          deliveryAddress: data.deliveryAddress
        }
      });
    } catch (error) {
      const message = error.response?.data?.detail || "Order placement failed. Insufficient stock or empty cart.";
      toast.error(message);
    }
  };

  const deliveryFee = cart.items?.length > 0 ? 5.99 : 0;
  const tax = cart.items?.length > 0 ? cart.total_amount * 0.08 : 0;
  
  // Calculate totals considering the coupon
  const subtotal = cart.total_amount || 0;
  const discount = appliedCoupon ? appliedCoupon.discount_amount : 0;
  // Make sure final subtotal doesn't go below 0
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const totalBeforePoints = discountedSubtotal + deliveryFee + tax;
  
  // Ensure we don't redeem more points than the total order amount or point balance
  const maxRedeemable = Math.min(pointsBalance, totalBeforePoints);
  const actualPointsToRedeem = Math.min(pointsToRedeem, maxRedeemable);
  
  const finalTotal = Math.max(0, totalBeforePoints - actualPointsToRedeem);

  const handlePointsChange = (e) => {
    let val = parseInt(e.target.value) || 0;
    if (val < 0) val = 0;
    if (val > maxRedeemable) val = Math.floor(maxRedeemable);
    setPointsToRedeem(val);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/cart" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Cart
      </Link>

      <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Shipping address & payment forms */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Shipping Address Section */}
              <div>
                <h3 className="flex items-center gap-2 font-display text-md font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
                  <MapPin className="h-4.5 w-4.5 text-primary-600" />
                  Delivery Details
                </h3>
                
                <div>
                  <label htmlFor="deliveryAddress" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Shipping Address
                  </label>
                  <textarea
                    id="deliveryAddress"
                    rows={4}
                    placeholder="Enter your street address, apartment number, city, state, zip code..."
                    className={`w-full rounded-xl border p-3 text-sm outline-none transition-all placeholder:text-slate-400 ${
                      errors.deliveryAddress 
                        ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                        : 'border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                    }`}
                    {...register("deliveryAddress", {
                      required: "Delivery address is required",
                      minLength: {
                        value: 10,
                        message: "Please write a detailed delivery address (at least 10 characters)"
                      }
                    })}
                  ></textarea>
                  {errors.deliveryAddress && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.deliveryAddress.message}</p>
                  )}
                </div>
              </div>

              {/* Delivery Slots Section */}
              <div>
                <h3 className="flex items-center gap-2 font-display text-md font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
                  <Clock className="h-4.5 w-4.5 text-primary-600" />
                  Select Delivery Slot
                </h3>
                {deliverySlots.length === 0 ? (
                  <p className="text-sm text-slate-500">No delivery slots available at the moment.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {deliverySlots.map(slot => {
                      const isAvailable = slot.available_capacity > 0;
                      return (
                        <label 
                          key={slot.id} 
                          className={`relative flex cursor-pointer rounded-xl border p-4 transition-all ${
                            !isAvailable ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200' 
                            : selectedSlotId === slot.id ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500' 
                            : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliverySlot"
                            value={slot.id}
                            disabled={!isAvailable}
                            checked={selectedSlotId === slot.id}
                            onChange={() => setSelectedSlotId(slot.id)}
                            className="mt-0.5 h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300"
                          />
                          <span className="ml-3 flex flex-col">
                            <span className="block text-sm font-bold text-slate-800">{slot.slot_name}</span>
                            <span className="block text-xs text-slate-500 mt-0.5">{slot.start_time} - {slot.end_time}</span>
                            {!isAvailable && <span className="block text-xs font-semibold text-red-500 mt-1">Fully Booked</span>}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Payment Methods Options */}
              <div>
                <h3 className="flex items-center gap-2 font-display text-md font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
                  <CreditCard className="h-4.5 w-4.5 text-primary-600" />
                  Select Payment Method
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* COD */}
                  <label className="relative flex cursor-pointer rounded-xl border border-slate-200 p-4 hover:bg-slate-50 focus:outline-none transition-all">
                    <input
                      type="radio"
                      value="COD"
                      className="mt-0.5 h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300"
                      {...register("paymentMethod")}
                    />
                    <span className="ml-3 flex flex-col">
                      <span className="block text-sm font-bold text-slate-800">Cash on Delivery</span>
                      <span className="block text-xs text-slate-500 mt-0.5">Pay upon package arrival</span>
                    </span>
                  </label>

                  {/* CARD */}
                  <label className="relative flex cursor-pointer rounded-xl border border-slate-200 p-4 hover:bg-slate-50 focus:outline-none transition-all">
                    <input
                      type="radio"
                      value="CARD"
                      className="mt-0.5 h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300"
                      {...register("paymentMethod")}
                    />
                    <span className="ml-3 flex flex-col">
                      <span className="block text-sm font-bold text-slate-800">Credit / Debit Card</span>
                      <span className="block text-xs text-slate-500 mt-0.5">Visa, Mastercard</span>
                    </span>
                  </label>

                  {/* UPI */}
                  <label className="relative flex cursor-pointer rounded-xl border border-slate-200 p-4 hover:bg-slate-50 focus:outline-none transition-all">
                    <input
                      type="radio"
                      value="UPI"
                      className="mt-0.5 h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300"
                      {...register("paymentMethod")}
                    />
                    <span className="ml-3 flex flex-col">
                      <span className="block text-sm font-bold text-slate-800">UPI / QR Scan</span>
                      <span className="block text-xs text-slate-500 mt-0.5">Instant secure transfer</span>
                    </span>
                  </label>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link to="/cart" className="text-sm font-semibold text-slate-500 hover:text-slate-800">
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting || cart.items?.length === 0}
                  className="flex justify-center items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <>
                      <Truck className="h-4.5 w-4.5" />
                      Place Order (₹{finalTotal.toFixed(2)})
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Mini Order Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
            <h2 className="font-display text-md font-bold text-slate-800 border-b border-slate-100 pb-3">
              Items in Order
            </h2>
            <div className="max-h-60 overflow-y-auto space-y-3 pr-2">
              {cart.items?.map((item) => (
                <div key={item.item_id} className="flex justify-between items-center text-sm">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-700 block truncate">
                      {item.product_name || `Product #${item.product_id}`}
                    </span>
                    <span className="text-xs text-slate-400">Qty: {item.quantity} × ₹{Number(item.price || 0).toFixed(2)}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-700 ml-2 flex-shrink-0">
                    ₹{Number(item.subtotal || 0).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Coupon Code Section */}
            <div className="border-t border-slate-100 pt-4 pb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
                <Tag className="h-4 w-4 text-primary-500" />
                Apply Promo Code
              </h3>
              
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Check className="h-4 w-4" />
                    <div>
                      <span className="font-bold text-sm block">{appliedCoupon.coupon_code}</span>
                      <span className="text-xs">Coupon applied successfully</span>
                    </div>
                  </div>
                  <button 
                    onClick={removeCoupon}
                    className="text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 p-1.5 rounded-lg transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FRESH20"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 uppercase transition-all"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon || !couponCode.trim()}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {validatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponError && (
                <p className="mt-2 text-xs font-medium text-red-500 flex items-center gap-1">
                  <X className="h-3 w-3" /> {couponError}
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 pb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
                <Gift className="h-4 w-4 text-primary-500" />
                Redeem Reward Points
              </h3>
              
              <div className="text-xs text-slate-500 mb-2">Available Balance: <span className="font-bold text-primary-600">{pointsBalance} pts</span></div>
              
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max={maxRedeemable}
                  value={pointsToRedeem}
                  onChange={handlePointsChange}
                  disabled={pointsBalance === 0}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all disabled:opacity-50 disabled:bg-slate-50"
                  placeholder="0"
                />
                <button
                  onClick={() => setPointsToRedeem(Math.floor(maxRedeemable))}
                  disabled={pointsBalance === 0}
                  type="button"
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Max
                </button>
              </div>
              {actualPointsToRedeem > 0 && (
                <p className="mt-2 text-xs font-medium text-emerald-600">
                  Using {actualPointsToRedeem} points (₹{actualPointsToRedeem} discount)
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Items Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              
              {discount > 0 && (
                <div className="flex justify-between text-xs font-bold text-emerald-600">
                  <span>Discount ({appliedCoupon?.coupon_code})</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-xs text-slate-500">
                <span>Estimated Delivery</span>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Sales Tax</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              {actualPointsToRedeem > 0 && (
                <div className="flex justify-between text-xs font-bold text-emerald-600">
                  <span>Points Redeemed</span>
                  <span>-₹{actualPointsToRedeem.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-800">
                <span>Final Total</span>
                <span className="text-primary-600">₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
