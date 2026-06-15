import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '../context/NotificationContext';
import { 
  Bell, BellOff, Check, Trash2, MailOpen, 
  Package, Truck, CreditCard, AlertTriangle,
  Filter, Clock, ChevronRight, Sparkles
} from 'lucide-react';

const FILTER_TABS = [
  { key: 'all', label: 'All', icon: Bell },
  { key: 'unread', label: 'Unread', icon: Sparkles },
  { key: 'ORDER', label: 'Orders', icon: Package },
  { key: 'DELIVERY', label: 'Deliveries', icon: Truck },
  { key: 'SYSTEM', label: 'System', icon: Bell },
];

const getTypeConfig = (type) => {
  switch (type) {
    case 'ORDER':
      return { 
        icon: Package, 
        color: 'text-emerald-600', 
        bg: 'bg-emerald-50', 
        border: 'border-l-emerald-500',
        badge: 'bg-emerald-100 text-emerald-700'
      };
    case 'DELIVERY':
      return { 
        icon: Truck, 
        color: 'text-blue-600', 
        bg: 'bg-blue-50', 
        border: 'border-l-blue-500',
        badge: 'bg-blue-100 text-blue-700'
      };
    case 'PAYMENT':
      return { 
        icon: CreditCard, 
        color: 'text-violet-600', 
        bg: 'bg-violet-50', 
        border: 'border-l-violet-500',
        badge: 'bg-violet-100 text-violet-700'
      };
    case 'LOW_STOCK':
      return { 
        icon: AlertTriangle, 
        color: 'text-amber-600', 
        bg: 'bg-amber-50', 
        border: 'border-l-amber-500',
        badge: 'bg-amber-100 text-amber-700'
      };
    default:
      return { 
        icon: Bell, 
        color: 'text-slate-600', 
        bg: 'bg-slate-50', 
        border: 'border-l-slate-400',
        badge: 'bg-slate-100 text-slate-700'
      };
  }
};

const getRelativeTime = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin === 1) return '1 minute ago';
  if (diffMin < 60) return `${diffMin} minutes ago`;
  if (diffHr === 1) return '1 hour ago';
  if (diffHr < 24) return `${diffHr} hours ago`;
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  return date.toLocaleDateString();
};

const Notifications = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllRead, deleteNotification } = useNotifications();
  const [activeFilter, setActiveFilter] = useState('all');
  const navigate = useNavigate();

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'unread') return !n.is_read;
    return n.type === activeFilter;
  });

  const getFilterCount = (key) => {
    if (key === 'all') return notifications.length;
    if (key === 'unread') return unreadCount;
    return notifications.filter(n => n.type === key).length;
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      await markAsRead(notif.id);
    }
    if (notif.order_id) {
      navigate('/orders');
    }
  };

  if (loading && notifications.length === 0) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-sm font-medium text-slate-500 font-display">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-emerald-600 text-white shadow-lg shadow-primary-500/25">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">Notification Center</h1>
            <p className="text-sm text-slate-500 font-medium">
              {unreadCount > 0 
                ? <span>You have <span className="text-primary-600 font-bold">{unreadCount}</span> unread notification{unreadCount !== 1 ? 's' : ''}</span>
                : 'All caught up!'
              }
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
          >
            <Check className="h-4 w-4" />
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
        {FILTER_TABS.map((tab) => {
          const TabIcon = tab.icon;
          const count = getFilterCount(tab.key);
          const isActive = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <TabIcon className="h-3.5 w-3.5" />
              {tab.label}
              {count > 0 && (
                <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notification List */}
      {filteredNotifications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 text-slate-300 mb-5">
            <BellOff className="h-10 w-10" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-700">No notifications here</h3>
          <p className="mt-1.5 text-slate-400 text-sm max-w-xs leading-relaxed">
            {activeFilter === 'unread'
              ? "You're all caught up! No unread notifications."
              : activeFilter === 'all'
                ? 'Your notification inbox is empty. We\'ll notify you about orders, deliveries, and more.'
                : `No ${activeFilter.toLowerCase()} notifications yet.`
            }
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredNotifications.map((notif, index) => {
              const config = getTypeConfig(notif.type);
              const Icon = config.icon;
              return (
                <motion.div
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.04, duration: 0.3 }}
                  className={`group flex items-start justify-between gap-4 p-5 rounded-2xl border border-l-4 transition-all cursor-pointer hover:shadow-md ${
                    notif.is_read
                      ? 'bg-white border-slate-100 ' + config.border + ' opacity-75 hover:opacity-100'
                      : 'bg-white border-slate-100 ' + config.border + ' shadow-sm'
                  }`}
                  onClick={() => handleNotificationClick(notif)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.bg}`}>
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${config.badge}`}>
                          {notif.type}
                        </span>
                        {!notif.is_read && (
                          <span className="flex h-2 w-2 rounded-full bg-primary-500 ring-4 ring-primary-50" />
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-800 leading-snug">{notif.title}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">{notif.message}</p>
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <Clock className="h-3 w-3 text-slate-300" />
                        <span className="text-[11px] text-slate-400 font-semibold">
                          {getRelativeTime(notif.created_at)}
                        </span>
                        {notif.order_id && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="flex items-center gap-0.5 text-[11px] font-bold text-primary-600">
                              View Order <ChevronRight className="h-3 w-3" />
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notif.is_read && (
                      <button
                        onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                        className="p-2 rounded-xl text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                        title="Mark as Read"
                      >
                        <MailOpen className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                      className="p-2 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Notifications;
