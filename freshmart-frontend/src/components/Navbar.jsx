import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import NotificationDropdown from './NotificationDropdown';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Bell, 
  User, 
  LogOut, 
  MessageSquare, 
  LayoutDashboard, 
  Menu, 
  X,
  ClipboardList,
  Heart,
  Gift,
  RotateCcw
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [bellShake, setBellShake] = useState(false);

  // Calculate total items in cart
  const cartItemsCount = cart.items?.reduce((total, item) => total + item.quantity, 0) || 0;

  // Bell shake animation when unread count changes
  useEffect(() => {
    if (unreadCount > 0) {
      setBellShake(true);
      const timer = setTimeout(() => setBellShake(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [unreadCount]);

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-200">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span>Fresh<span className="text-primary-600">Mart</span></span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className={`text-sm font-medium transition-colors hover:text-primary-600 ${isActive('/') ? 'text-primary-600 font-semibold' : 'text-slate-600'}`}
            >
              Shop Products
            </Link>
            
            {user && (
              <>
                <Link 
                  to="/orders" 
                  className={`text-sm font-medium transition-colors hover:text-primary-600 ${isActive('/orders') ? 'text-primary-600 font-semibold' : 'text-slate-600'}`}
                >
                  My Orders
                </Link>
                <Link 
                  to="/rewards" 
                  className={`text-sm font-medium transition-colors hover:text-primary-600 ${isActive('/rewards') ? 'text-primary-600 font-semibold' : 'text-slate-600'}`}
                >
                  Rewards
                </Link>
                <Link 
                  to="/returns" 
                  className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary-600 ${isActive('/returns') ? 'text-primary-600 font-semibold' : 'text-slate-600'}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  My Returns
                </Link>
                <Link 
                  to="/ai-chat" 
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary-600 ${isActive('/ai-chat') ? 'text-primary-600 font-semibold' : 'text-slate-600'}`}
                >
                  <MessageSquare className="h-4 w-4 text-emerald-500" />
                  AI Assistant
                </Link>
              </>
            )}
          </div>

          {/* Actions & Profile */}
          <div className="hidden md:flex items-center gap-4">
            {user && isAdmin && (
              <Link 
                to="/admin" 
                className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            )}

            {user && (
              <>
                {/* Notifications Button */}
                <div className="relative">
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-primary-600 transition-colors"
                  >
                    <Bell className={`h-5 w-5 ${bellShake ? 'animate-[bell-shake_0.5s_ease-in-out]' : ''}`} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>
                  <NotificationDropdown
                    isOpen={notifDropdownOpen}
                    onClose={() => setNotifDropdownOpen(false)}
                  />
                </div>

                {/* Wishlist Button */}
                <Link 
                  to="/wishlist" 
                  className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-red-500 hover:fill-red-50 transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart className="h-5 w-5" />
                </Link>

                {/* Cart Button */}
                <Link 
                  to="/cart" 
                  className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  aria-label="Shopping Cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemsCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white ring-2 ring-white">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>

                {/* User menu / Logout */}
                <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-slate-800">{user.username}</span>
                    <span className="text-[10px] text-slate-500 capitalize">{user.role.toLowerCase()}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            {!user && (
              <div className="flex items-center gap-3">
                <Link 
                  to="/login" 
                  className="text-sm font-semibold text-slate-700 hover:text-primary-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-3">
            {user && (
              <>
                <Link to="/wishlist" className="relative rounded-full p-1.5 text-slate-500 hover:text-red-500" aria-label="Wishlist">
                  <Heart className="h-5 w-5" />
                </Link>
                <Link to="/cart" className="relative rounded-full p-1.5 text-slate-500" aria-label="Cart">
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>
                <Link to="/notifications" className="relative rounded-full p-1.5 text-slate-500" aria-label="Notifications">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2">
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary-600"
          >
            Shop Products
          </Link>
          
          {user ? (
            <>
              <Link 
                to="/orders" 
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary-600"
              >
                My Orders
              </Link>
              <Link 
                to="/rewards" 
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary-600"
              >
                Rewards
              </Link>
              <Link 
                to="/returns" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary-600"
              >
                <RotateCcw className="h-4 w-4" />
                My Returns
              </Link>
              <Link 
                to="/ai-chat" 
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary-600"
              >
                AI Assistant
              </Link>
              {isAdmin && (
                <Link 
                  to="/admin" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-slate-900 font-semibold bg-slate-100"
                >
                  Admin Panel
                </Link>
              )}
              <div className="border-t border-slate-100 pt-3">
                <div className="px-3 py-1 text-sm font-semibold text-slate-800">{user.username}</div>
                <div className="px-3 pb-2 text-xs text-slate-500 capitalize">{user.role}</div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link 
                to="/login" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center rounded-lg bg-primary-600 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
