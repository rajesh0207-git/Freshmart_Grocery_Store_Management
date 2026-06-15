import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ClipboardList, Calendar, Package, Truck, ChevronRight, ChevronDown, ChevronUp, CreditCard, MapPin, X, Wallet, ShoppingBag, XCircle, RotateCcw, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { value: 'UPI', label: 'UPI', icon: '📱' },
  { value: 'CREDIT_CARD', label: 'Credit Card', icon: '💳' },
  { value: 'DEBIT_CARD', label: 'Debit Card', icon: '🏧' },
  { value: 'NET_BANKING', label: 'Net Banking', icon: '🏦' },
  { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: '💵' },
];

const RETURN_REASONS = [
  'Item damaged or defective',
  'Wrong item delivered',
  'Item expired or spoiled',
  'Item missing from order',
  'Quality not as expected',
  'Changed my mind',
  'Other'
];

const Orders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Pay Now modal state
  const [payModal, setPayModal] = useState(null);
  const [payMethod, setPayMethod] = useState('UPI');
  const [payAddress, setPayAddress] = useState('');

  // Cancel modal state
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  // Return modal state
  const [returnModal, setReturnModal] = useState(null);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const fetchOrdersAndDeliveries = async () => {
    setLoading(true);
    try {
      const [ordersRes, deliveriesRes, returnsRes] = await Promise.all([
        api.get('/api/orders/my-orders'),
        api.get('/api/deliveries/my-deliveries'),
        api.get('/api/returns/my-returns')
      ]);
      setOrders(ordersRes.data);
      setDeliveries(deliveriesRes.data);
      setReturns(returnsRes.data);
    } catch (error) {
      console.error("Failed to load purchases:", error);
      toast.error("Failed to load orders history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersAndDeliveries();
  }, []);

  const toggleExpand = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      await api.put(`/api/orders/${cancelModal.id}/cancel`);
      toast.success(`Order #FMRT-00${cancelModal.id} cancelled successfully.`);
      setOrders(prev => prev.map(o => o.id === cancelModal.id ? { ...o, order_status: 'CANCELLED' } : o));
      setCancelModal(null);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  const handleReturnSubmit = async () => {
    const reason = returnReason === 'Other' ? customReason.trim() : returnReason;
    if (!reason) { toast.error('Please provide a reason.'); return; }
    setSubmittingReturn(true);
    try {
      await api.post('/api/returns/', { order_id: returnModal.id, reason });
      toast.success('Return request submitted successfully!');
      setReturnModal(null);
      setReturnReason(RETURN_REASONS[0]);
      setCustomReason('');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit return request.');
    } finally {
      setSubmittingReturn(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">PENDING PAYMENT</span>;
      case 'CONFIRMED':
        return <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">PAID & CONFIRMED</span>;
      case 'SHIPPED':
        return <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700">SHIPPED</span>;
      case 'DELIVERED':
        return <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">DELIVERED</span>;
      case 'CANCELLED':
        return <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">CANCELLED</span>;
      case 'RETURN_PENDING':
        return <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700"><Clock className="h-3 w-3" />RETURN PENDING</span>;
      case 'RETURN_APPROVED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700"><RotateCcw className="h-3 w-3" />RETURN APPROVED</span>;
      case 'RETURN_COMPLETED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-bold text-purple-700"><CheckCircle className="h-3 w-3" />RETURN COMPLETED</span>;
      default:
        return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{status}</span>;
    }
  };

  const getLinkedDelivery = (orderId) => {
    return deliveries.find(d => d.order_id === orderId) || null;
  };

  const getLinkedReturn = (orderId) => {
    return returns.find(r => r.order_id === orderId) || null;
  };

  const openPayModal = (order) => {
    setPayModal(order);
    setPayMethod('UPI');
    setPayAddress('');
  };

  const closePayModal = () => {
    setPayModal(null);
  };

  const handlePayNow = () => {
    if (!payAddress.trim()) {
      toast.error("Please enter your delivery address.");
      return;
    }
    closePayModal();
    navigate('/payment', {
      state: {
        orderId: payModal.id,
        totalAmount: payModal.total_amount,
        paymentMethod: payMethod,
        deliveryAddress: payAddress,
      }
    });
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-2.5 mb-8">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <ClipboardList className="h-5 w-5" />
        </span>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">My Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 mb-4">
            <ClipboardList className="h-8 w-8" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-800">No orders placed yet</h3>
          <p className="mt-1 text-slate-500 text-sm max-w-xs">You haven't ordered any fresh goods yet.</p>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors">
            Browse Groceries
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const delivery = getLinkedDelivery(order.id);
            const returnReq = getLinkedReturn(order.id);
            const isPending = order.order_status === 'PENDING';
            const isConfirmed = order.order_status === 'CONFIRMED';
            const isDelivered = order.order_status === 'DELIVERED';
            const isCancelled = order.order_status === 'CANCELLED';
            const isReturnPending = order.order_status === 'RETURN_PENDING';
            const isReturnApproved = order.order_status === 'RETURN_APPROVED';
            const isReturnCompleted = order.order_status === 'RETURN_COMPLETED';
            const hasActiveReturn = isReturnPending || isReturnApproved || isReturnCompleted;
            const isCancellable = isPending || isConfirmed;
            const isExpanded = expandedOrder === order.id;
            return (
              <div
                key={order.id}
                className={`bg-white rounded-3xl border shadow-sm hover:shadow-md transition-shadow ${isPending ? 'border-amber-200' : 'border-slate-100'}`}
              >
                {/* Clickable Header */}
                <div
                  className="p-6 cursor-pointer select-none"
                  onClick={() => toggleExpand(order.id)}
                >
                  {/* Header info */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-4 gap-3">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 font-bold tracking-wider uppercase block">ORDER CODE</span>
                      <span className="font-extrabold text-slate-800 text-sm sm:text-md">#FMRT-00{order.id}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-4 w-4" />
                        {new Date(order.created_at || Date.now()).toLocaleDateString()}
                      </div>
                      <div>
                        {getStatusBadge(order.order_status)}
                      </div>
                    </div>
                  </div>

                  {/* Body info */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 font-bold uppercase block">TOTAL AMOUNT</span>
                      <span className="text-lg font-extrabold text-primary-600">₹{order.total_amount?.toFixed(2)}</span>
                    </div>

                    {/* Order Items Summary */}
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-4 justify-between">
                      <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-700">
                          {order.items?.length || 0} Item(s)
                        </span>
                        <button
                          className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors ml-1"
                          onClick={(e) => { e.stopPropagation(); toggleExpand(order.id); }}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" />
                              Hide Details
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" />
                              View Details
                            </>
                          )}
                        </button>
                      </div>

                      {/* Show Pay Now for PENDING orders */}
                      {isPending && (
                        <button
                          onClick={(e) => { e.stopPropagation(); openPayModal(order); }}
                          className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2 text-xs font-bold text-white transition-colors shadow-sm shadow-amber-200"
                        >
                          <CreditCard className="h-4 w-4" />
                          Pay Now
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {/* Cancel Order for PENDING or CONFIRMED */}
                      {isCancellable && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setCancelModal(order); }}
                          className="flex items-center gap-1.5 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 px-4 py-2 text-xs font-bold text-red-600 transition-colors"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Order
                        </button>
                      )}

                      {/* Return Request for DELIVERED orders (only if no return exists) */}
                      {isDelivered && !returnReq && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setReturnModal(order); }}
                          className="flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 px-4 py-2 text-xs font-bold text-rose-600 transition-colors"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Request Return
                        </button>
                      )}

                      {/* Track Return for orders with active returns */}
                      {hasActiveReturn && returnReq && (
                        <Link
                          to="/returns"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Track Return
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      )}

                      {/* Show Track Delivery for non-pending, non-return orders with delivery */}
                      {!isPending && !isCancelled && !hasActiveReturn && delivery && (
                        <div className="flex flex-col items-end gap-2" onClick={(e) => e.stopPropagation()}>
                          {delivery.estimated_time && (
                            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                              <Calendar className="h-3.5 w-3.5 text-primary-500" />
                              Est. Delivery: {delivery.estimated_time}
                            </div>
                          )}
                          <Link
                            to={`/delivery-tracking/${delivery.id}`}
                            className="flex items-center gap-1.5 rounded-xl border border-primary-200 bg-primary-50 px-4 py-2 text-xs font-bold text-primary-700 hover:bg-primary-100 transition-colors"
                          >
                            <Truck className="h-4 w-4" />
                            Track Delivery
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expandable Order Items Section */}
                {isExpanded && order.items && order.items.length > 0 && (
                  <div className="border-t border-slate-100 bg-slate-50/50 rounded-b-3xl px-6 py-4">
                    <div className="flex items-center gap-2 mb-3">
                      <ShoppingBag className="h-4 w-4 text-slate-500" />
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Order Items</span>
                    </div>
                    <div className="space-y-3">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-4 bg-white rounded-2xl border border-slate-100 p-3.5 shadow-sm hover:shadow-md transition-shadow"
                        >
                          {/* Product Image - clickable */}
                          <Link
                            to={`/products/${item.product_id}`}
                            className="flex-shrink-0 h-14 w-14 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 hover:border-primary-300 hover:ring-2 hover:ring-primary-100 transition-all"
                          >
                            {item.product?.image ? (
                              <img
                                src={item.product.image.startsWith('http') ? item.product.image : `http://localhost:8000${item.product.image}`}
                                alt={item.product?.name || 'Product'}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-slate-300">
                                <Package className="h-6 w-6" />
                              </div>
                            )}
                          </Link>

                          {/* Product Info */}
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/products/${item.product_id}`}
                              className="text-sm font-bold text-slate-800 truncate block hover:text-primary-600 transition-colors"
                            >
                              {item.product?.name || `Product #${item.product_id}`}
                            </Link>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-slate-500">
                                Qty: <span className="font-semibold text-slate-700">{item.quantity}</span>
                              </span>
                              <span className="text-xs text-slate-300">•</span>
                              <span className="text-xs text-slate-500">
                                Unit Price: <span className="font-semibold text-slate-700">₹{item.price?.toFixed(2)}</span>
                              </span>
                            </div>
                          </div>

                          {/* Item Total */}
                          <div className="text-right flex-shrink-0">
                            <span className="text-sm font-extrabold text-primary-600">
                              ₹{(item.quantity * item.price)?.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Items Total Footer */}
                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-200">
                      <span className="text-xs font-bold text-slate-500 uppercase">Order Total</span>
                      <span className="text-base font-extrabold text-slate-800">₹{order.total_amount?.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {/* Pending payment notice banner */}
                {isPending && (
                  <div className="mx-6 mb-4 flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-100 px-4 py-2.5">
                    <Wallet className="h-4 w-4 text-amber-500 shrink-0" />
                    <p className="text-xs text-amber-700 font-medium">
                      This order is awaiting payment. Click <strong>Pay Now</strong> to complete your purchase.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pay Now Modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 space-y-6 animate-fade-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-extrabold text-slate-900">Complete Payment</h2>
                <p className="text-xs text-slate-400 mt-0.5">Order #FMRT-00{payModal.id} • ₹{payModal.total_amount?.toFixed(2)}</p>
              </div>
              <button
                onClick={closePayModal}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Payment Method</label>
              <div className="grid grid-cols-1 gap-2">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => setPayMethod(method.value)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                      payMethod === method.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-lg">{method.icon}</span>
                    {method.label}
                    {payMethod === method.value && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-primary-500"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                <MapPin className="inline h-3.5 w-3.5 mr-1" />
                Delivery Address
              </label>
              <textarea
                rows={3}
                value={payAddress}
                onChange={(e) => setPayAddress(e.target.value)}
                placeholder="Enter your full delivery address..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 bg-white transition-all shadow-sm resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={closePayModal}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handlePayNow}
                className="flex-1 flex justify-center items-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-bold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-all"
              >
                <CreditCard className="h-4 w-4" />
                Proceed to Pay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 animate-fade-in">
            <div className="flex items-center gap-4 mb-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">Cancel Order?</h2>
                <p className="text-xs text-slate-400">Order #FMRT-00{cancelModal.id}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-6 bg-slate-50 rounded-xl p-4 border border-slate-100">
              Are you sure you want to cancel this order? This action <strong>cannot be undone</strong>. Your cart will not be restored.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCancelModal(null)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
              >
                Keep Order
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="flex-1 flex justify-center items-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-bold text-white hover:bg-red-700 transition-all disabled:opacity-60"
              >
                {cancelling ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <XCircle className="h-4 w-4" />}
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Request Modal */}
      {returnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100">
                  <RotateCcw className="h-5 w-5 text-rose-600" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900">Request Return</h2>
                  <p className="text-xs text-slate-400">Order #FMRT-00{returnModal.id}</p>
                </div>
              </div>
              <button
                onClick={() => setReturnModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Reason for Return</label>
                <div className="space-y-2">
                  {RETURN_REASONS.map(reason => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setReturnReason(reason)}
                      className={`w-full flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm font-medium text-left transition-all ${
                        returnReason === reason
                          ? 'border-rose-400 bg-rose-50 text-rose-700'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full border-2 shrink-0 ${
                        returnReason === reason ? 'bg-rose-500 border-rose-500' : 'border-slate-300'
                      }`} />
                      {reason}
                    </button>
                  ))}
                </div>
              </div>
              {returnReason === 'Other' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Please Describe</label>
                  <textarea
                    rows={3}
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Describe your reason for return..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400 bg-white transition-all shadow-sm resize-none"
                  />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setReturnModal(null)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleReturnSubmit}
                disabled={submittingReturn}
                className="flex-1 flex justify-center items-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700 transition-all disabled:opacity-60"
              >
                {submittingReturn ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <RotateCcw className="h-4 w-4" />}
                Submit Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
