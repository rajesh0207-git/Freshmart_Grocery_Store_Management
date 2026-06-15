import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { CartProvider } from './context/CartContext';
import { Toaster } from 'react-hot-toast';

// Layouts & Guards
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Storefront pages
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import Orders from './pages/Orders';
import DeliveryTracking from './pages/DeliveryTracking';
import Notifications from './pages/Notifications';
import AIChat from './pages/AIChat';
import Wishlist from './pages/Wishlist';
import Rewards from './pages/Rewards';
import Returns from './pages/Returns';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import AdminReports from './pages/AdminReports';
import AdminProducts from './pages/AdminProducts';
import InventoryManagement from './pages/InventoryManagement';
import AdminOrders from './pages/AdminOrders';
import AdminDeliveries from './pages/AdminDeliveries';
import AdminCoupons from './pages/AdminCoupons';
import AdminReturns from './pages/AdminReturns';
import AdminDeliverySlots from './pages/AdminDeliverySlots';

// Wrapper for Storefront Pages (displays standard Navbar and Footer)
const StorefrontLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex-grow">{children}</div>
      <footer className="bg-slate-900 text-slate-400 py-8 text-center border-t border-slate-850 text-xs font-semibold mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-display text-sm font-bold text-white mb-2">FreshMart Grocery Store Management Platform</p>
          <p className="text-slate-500">FastAPI backend integrated with JWT authorization, MySQL database, and AI consulting.</p>
          <p className="mt-4 text-slate-605">&copy; {new Date().getFullYear()} FreshMart. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <CartProvider>
            {/* Toast Notification Container */}
            <Toaster 
            position="top-right" 
            toastOptions={{
              className: 'font-sans text-sm font-semibold rounded-2xl shadow-md border border-slate-100',
              duration: 3500,
            }}
          />

          <Routes>
            {/* Storefront Routes (with Navbar and Footer) */}
            <Route path="/" element={<StorefrontLayout><ProductListing /></StorefrontLayout>} />
            <Route path="/products/:productId" element={<StorefrontLayout><ProductDetails /></StorefrontLayout>} />
            <Route path="/login" element={<StorefrontLayout><Login /></StorefrontLayout>} />
            <Route path="/register" element={<StorefrontLayout><Register /></StorefrontLayout>} />
            
            {/* Protected Storefront Routes */}
            <Route path="/cart" element={
              <ProtectedRoute>
                <StorefrontLayout><Cart /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/wishlist" element={
              <ProtectedRoute>
                <StorefrontLayout><Wishlist /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/checkout" element={
              <ProtectedRoute>
                <StorefrontLayout><Checkout /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/payment" element={
              <ProtectedRoute>
                <StorefrontLayout><Payment /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute>
                <StorefrontLayout><Orders /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/delivery-tracking/:deliveryId" element={
              <ProtectedRoute>
                <StorefrontLayout><DeliveryTracking /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute>
                <StorefrontLayout><Notifications /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/ai-chat" element={
              <ProtectedRoute>
                <StorefrontLayout><AIChat /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/rewards" element={
              <ProtectedRoute>
                <StorefrontLayout><Rewards /></StorefrontLayout>
              </ProtectedRoute>
            } />
            <Route path="/returns" element={
              <ProtectedRoute>
                <StorefrontLayout><Returns /></StorefrontLayout>
              </ProtectedRoute>
            } />

            {/* Protected Admin Console Routes (No storefront Navbar/Footer, uses Sidebar) */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminReports />
              </ProtectedRoute>
            } />
            <Route path="/admin/products" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminProducts />
              </ProtectedRoute>
            } />
            <Route path="/admin/inventory" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <InventoryManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/orders" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminOrders />
              </ProtectedRoute>
            } />
            <Route path="/admin/deliveries" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDeliveries />
              </ProtectedRoute>
            } />
            <Route path="/admin/coupons" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCoupons />
              </ProtectedRoute>
            } />
            <Route path="/admin/returns" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminReturns />
              </ProtectedRoute>
            } />
            <Route path="/admin/delivery-slots" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDeliverySlots />
              </ProtectedRoute>
            } />
          </Routes>
        </CartProvider>
      </NotificationProvider>
    </AuthProvider>
  </Router>
  );
}

export default App;
