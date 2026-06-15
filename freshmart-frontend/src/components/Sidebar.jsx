import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Package, 
  Boxes, 
  ClipboardList, 
  Truck, 
  Home,
  Tag,
  RotateCcw,
  LineChart
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    {
      name: 'Overview Dashboard',
      path: '/admin',
      icon: BarChart3
    },
    {
      name: 'Business Reports',
      path: '/admin/reports',
      icon: LineChart
    },
    {
      name: 'Product Catalog',
      path: '/admin/products',
      icon: Package
    },
    {
      name: 'Inventory Control',
      path: '/admin/inventory',
      icon: Boxes
    },
    {
      name: 'All Orders',
      path: '/admin/orders',
      icon: ClipboardList
    },
    {
      name: 'Deliveries Control',
      path: '/admin/deliveries',
      icon: Truck
    },
    {
      name: 'Coupons & Discounts',
      path: '/admin/coupons',
      icon: Tag
    },
    {
      name: 'Delivery Slots',
      path: '/admin/delivery-slots',
      icon: Truck
    },
    {
      name: 'Return Requests',
      path: '/admin/returns',
      icon: RotateCcw
    }
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="w-64 bg-slate-900 text-white h-screen sticky top-0 flex flex-col justify-between border-r border-slate-800 shrink-0 overflow-y-auto scrollbar-thin" style={{ scrollbarWidth: 'thin' }}>
      <div className="p-6">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">
          Admin Console
        </div>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active 
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-900/30' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Return Home Link */}
      <div className="p-6 border-t border-slate-800">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
        >
          <Home className="h-5 w-5" />
          Back to Storefront
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
