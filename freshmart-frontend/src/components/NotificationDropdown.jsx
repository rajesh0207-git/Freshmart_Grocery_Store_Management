import React, { useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '../context/NotificationContext';
import { 
  Package, Truck, CreditCard, Bell, BellOff,
  Check, ChevronRight, Clock
} from 'lucide-react';

const getTypeConfig = (type) => {
  switch (type) {
    case 'ORDER':
      return { icon: Package, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' };
    case 'DELIVERY':
      return { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' };
    case 'PAYMENT':
      return { icon: CreditCard, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200' };
    default:
      return { icon: Bell, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' };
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
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
};

const NotificationDropdown = ({ isOpen, onClose }) => {
  const { notifications, markAsRead, markAllRead, unreadCount } = useNotifications();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const recentNotifications = notifications.slice(0, 5);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      await markAsRead(notif.id);
    }
    if (notif.order_id) {
      navigate(`/orders`);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute right-0 top-full mt-2 w-96 rounded-2xl border border-slate-100 bg-white/95 backdrop-blur-xl shadow-2xl shadow-slate-200/60 z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">Notifications</h3>
              {unreadCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1.5 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); markAllRead(); }}
                className="flex items-center gap-1 text-[11px] font-bold text-primary-600 hover:text-primary-700 transition-colors"
              >
                <Check className="h-3 w-3" />
                Mark all read
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {recentNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 mb-3">
                  <BellOff className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-400">No notifications yet</p>
                <p className="text-xs text-slate-400 mt-0.5">We'll notify you when something arrives</p>
              </div>
            ) : (
              recentNotifications.map((notif, index) => {
                const config = getTypeConfig(notif.type);
                const Icon = config.icon;
                return (
                  <motion.button
                    key={notif.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleNotificationClick(notif)}
                    className={`w-full flex items-start gap-3 px-5 py-3.5 text-left hover:bg-slate-50/80 transition-colors border-b border-slate-50 last:border-0 ${
                      !notif.is_read ? 'bg-primary-50/30' : ''
                    }`}
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${config.bg}`}>
                      <Icon className={`h-4 w-4 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-800 truncate">{notif.title}</p>
                        {!notif.is_read && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{notif.message}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3 text-slate-300" />
                        <span className="text-[10px] font-semibold text-slate-400">{getRelativeTime(notif.created_at)}</span>
                      </div>
                    </div>
                  </motion.button>
                );
              })
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <Link
              to="/notifications"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 px-5 py-3 border-t border-slate-100 text-xs font-bold text-primary-600 hover:bg-primary-50/50 transition-colors"
            >
              View All Notifications
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationDropdown;
