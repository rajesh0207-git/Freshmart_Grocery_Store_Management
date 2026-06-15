import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Truck, ArrowLeft, MapPin, CheckCircle, Package, Clock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const DeliveryTracking = () => {
  const { deliveryId } = useParams();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDeliveryDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/deliveries/${deliveryId}`);
      setDelivery(response.data);
    } catch (error) {
      console.error("Failed to load delivery tracking details:", error);
      toast.error("Failed to load delivery details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryDetails();
    
    // Poll delivery status every 15 seconds to check for admin edits
    const interval = setInterval(fetchDeliveryDetails, 15000);
    return () => clearInterval(interval);
  }, [deliveryId]);

  if (loading && !delivery) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800 font-display">Tracking Record Not Found</h2>
        <p className="text-slate-500 mt-2">We could not find any active dispatch details matching this tracking code.</p>
        <Link to="/orders" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
          <ArrowLeft className="h-4 w-4" /> View My Orders
        </Link>
      </div>
    );
  }

  const steps = [
    {
      title: 'Order Confirmed',
      description: 'Your payment was successfully approved.',
      statusKey: 'ASSIGNED',
      icon: ShieldCheck
    },
    {
      title: 'Out for Delivery',
      description: 'Package has been hand-off to dispatch rider.',
      statusKey: 'IN_TRANSIT',
      icon: Truck
    },
    {
      title: 'Delivered',
      description: 'Groceries dropped at your doorstep.',
      statusKey: 'DELIVERED',
      icon: CheckCircle
    }
  ];

  const getStatusIndex = (status) => {
    if (status === 'ASSIGNED') return 0;
    if (status === 'IN_TRANSIT') return 1;
    if (status === 'DELIVERED') return 2;
    return 0;
  };

  const activeIndex = getStatusIndex(delivery.delivery_status);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/orders" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-8">Delivery Tracker</h1>

      {/* Main card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-8">
        
        {/* Top Info Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 pb-6">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-bold tracking-wider uppercase block">TRACKING REFERENCE</span>
            <span className="font-extrabold text-slate-800 text-sm sm:text-md">#FMRT-TRK-00{delivery.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-sm font-bold text-slate-700 capitalize">
              Rider Status: <span className="text-primary-600">{delivery.delivery_status.replace('_', ' ').toLowerCase()}</span>
            </span>
          </div>
        </div>

        {/* Stepper Progress Timeline */}
        <div className="relative pl-6 space-y-8 border-l border-slate-200 ml-4 py-2">
          {steps.map((step, idx) => {
            const StepIcon = step.icon;
            const isCompleted = idx <= activeIndex;
            const isActive = idx === activeIndex;

            return (
              <div key={idx} className="relative">
                {/* Dot */}
                <div 
                  className={`absolute -left-10 top-0.5 flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white transition-all ${
                    isActive 
                      ? 'bg-primary-600 text-white animate-bounce' 
                      : isCompleted 
                      ? 'bg-primary-200 text-primary-700' 
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <StepIcon className="h-4 w-4" />
                </div>

                {/* Content */}
                <div className="space-y-1 pl-4">
                  <h3 className={`font-display text-sm font-bold ${isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                    {step.title}
                  </h3>
                  <p className={`text-xs ${isCompleted ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Delivery Address & Metadata details */}
        <div className="border-t border-slate-100 pt-6 space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase block">SHIPPING DESTINATION</span>
              <p className="text-sm font-medium text-slate-700 mt-1 leading-relaxed">
                {delivery.delivery_address}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase block">LAST UPDATE RECEIVED</span>
              <p className="text-sm font-semibold text-slate-700 mt-1">
                {new Date(delivery.updated_at || delivery.created_at).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryTracking;
