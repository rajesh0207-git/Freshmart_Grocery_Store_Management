import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle2, XCircle, CreditCard, ArrowRight, RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { load } from '@cashfreepayments/cashfree-js';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  const [stage, setStage] = useState('loading'); // 'loading' | 'cancelled' | 'verifying' | 'success' | 'failed'
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [cashfree, setCashfree] = useState(null);
  const hasInitialized = useRef(false);

  // Load Cashfree SDK once on mount
  useEffect(() => {
    const initCashfree = async () => {
      try {
        const cf = await load({ mode: 'sandbox' });
        setCashfree(cf);
      } catch (err) {
        console.error('Failed to load Cashfree SDK:', err);
        toast.error('Could not load payment gateway. Please refresh.');
        setStage('failed');
      }
    };
    initCashfree();
  }, []);

  // Start payment once SDK is ready
  useEffect(() => {
    if (cashfree && state?.orderId && !hasInitialized.current) {
      hasInitialized.current = true;
      startCashfreePayment();
    }
  }, [cashfree]);

  const verifyPayment = async () => {
    setStage('verifying');
    try {
      // Small delay to allow Cashfree backend to process the payment
      await new Promise(resolve => setTimeout(resolve, 2500));

      const response = await api.post(`/api/payments/cashfree/verify/${state.orderId}`);
      setPaymentDetails(response.data);

      if (response.data.payment_status === 'SUCCESS') {
        setStage('success');
        toast.success('Payment completed successfully!');
      } else {
        setStage('failed');
        toast.error('Payment was not confirmed. Please retry.');
      }
    } catch (error) {
      const detail = error.response?.data?.detail;
      if (detail === 'Payment already processed') {
        setStage('success');
        toast.success('Payment already confirmed!');
      } else {
        toast.error(detail || 'Payment verification error.');
        setStage('failed');
      }
    }
  };

  const startCashfreePayment = async () => {
    if (!state?.orderId) {
      toast.error('Invalid payment routing.');
      navigate('/cart');
      return;
    }

    setStage('loading');
    try {
      // Create Cashfree session on backend
      const response = await api.post(`/api/payments/cashfree/session/${state.orderId}`);

      if (!response.data.payment_session_id) {
        toast.error('Failed to generate payment session. Please retry.');
        setStage('failed');
        return;
      }

      // Open Cashfree drop-in modal
      cashfree.checkout({
        paymentSessionId: response.data.payment_session_id,
        redirectTarget: '_modal'
      }).then((result) => {
        if (result.error) {
          // User cancelled modal or it errored — let them retry without marking as failed
          console.warn('Cashfree modal closed:', result.error);
          setStage('cancelled');
        } else {
          // Modal completed (payment attempted) — verify with backend
          verifyPayment();
        }
      });

    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to start payment session.');
      setStage('failed');
    }
  };

  // ── Screens ──────────────────────────────────────────────────────────────

  if (stage === 'loading') {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-slate-50 px-4">
        <div className="bg-white px-8 py-12 rounded-3xl border border-slate-100 shadow-xl text-center max-w-md w-full space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary-500 border-t-transparent flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-primary-600 animate-pulse" />
            </div>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-slate-800">Opening Payment Gateway</h2>
          <p className="text-slate-500 text-sm">Connecting to Cashfree Secure Checkout. Please wait…</p>
          <div className="border-t border-slate-100 pt-4 text-xs text-slate-400 font-semibold uppercase">
            Order #{state?.orderId} • Total: ₹{Number(state?.totalAmount || 0).toFixed(2)}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'verifying') {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-slate-50 px-4">
        <div className="bg-white px-8 py-12 rounded-3xl border border-slate-100 shadow-xl text-center max-w-md w-full space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-indigo-400 border-t-transparent"></div>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-slate-800">Confirming Payment</h2>
          <p className="text-slate-500 text-sm">Verifying your transaction with Cashfree. Please do not close or refresh this page.</p>
        </div>
      </div>
    );
  }

  if (stage === 'cancelled') {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4">
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-xl text-center max-w-md w-full space-y-6">
          <div className="flex justify-center text-amber-400">
            <X className="h-20 w-20 bg-amber-50 rounded-full p-4" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">Payment Cancelled</h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            You closed the payment window before completing the transaction. Your order is still saved — you can try again anytime.
          </p>
          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={() => { hasInitialized.current = false; startCashfreePayment(); }}
              className="w-full flex justify-center items-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-all"
            >
              <CreditCard className="h-4 w-4" />
              Try Payment Again
            </button>
            <Link
              to="/orders"
              className="w-full flex justify-center items-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'success') {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4">
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-xl text-center max-w-md w-full space-y-6">
          <div className="flex justify-center text-green-500">
            <CheckCircle2 className="h-20 w-20 fill-green-50" />
          </div>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">Payment Successful!</h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            Thank you for shopping at FreshMart! Your payment was processed and a delivery has been scheduled.
          </p>
          <div className="bg-slate-50 rounded-2xl p-4 text-left text-sm space-y-2 border border-slate-100">
            <div className="flex justify-between text-xs text-slate-400 font-semibold">
              <span>TRANSACTION ID</span>
              <span className="text-slate-700 truncate max-w-[200px]">{paymentDetails?.transaction_id ?? '—'}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-400 font-semibold">
              <span>AMOUNT PAID</span>
              <span className="text-slate-700 font-bold">₹{Number(paymentDetails?.amount ?? 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-400 font-semibold">
              <span>METHOD</span>
              <span className="text-slate-700 font-bold">{paymentDetails?.payment_method ?? 'CASHFREE'}</span>
            </div>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/orders"
              className="w-full flex justify-center items-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-all"
            >
              Track My Delivery
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/" className="text-xs font-semibold text-slate-400 hover:text-primary-600 transition-colors">
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // stage === 'failed'
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4">
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-xl text-center max-w-md w-full space-y-6">
        <div className="flex justify-center text-red-500">
          <XCircle className="h-20 w-20 fill-red-50" />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">Payment Failed</h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          The transaction could not be completed. Please try again using a different payment method or card.
        </p>
        <div className="pt-2 flex flex-col gap-2">
          <button
            onClick={() => { hasInitialized.current = false; startCashfreePayment(); }}
            className="w-full flex justify-center items-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-md hover:bg-slate-800 transition-all"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Payment
          </button>
          <Link
            to="/cart"
            className="w-full flex justify-center items-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
          >
            Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Payment;
