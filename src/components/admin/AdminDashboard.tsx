
import React, { useMemo } from 'react';
import { Users, ShoppingCart, Package, TrendingUp, Activity, Clock, AlertTriangle, Eye, Heart } from 'lucide-react';
import { Product } from '../ProductCatalog';
import { Order } from '../../services/orderService';
import { DashboardStatSkeleton, DashboardListSkeleton } from '../Skeletons';

interface AdminDashboardProps {
  totalProducts: number;
  totalOrders: number;
  totalAdminStaff: number;
  products?: Product[];
  orders?: Order[];
  onViewOrders?: () => void;
  isLoading?: boolean;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  totalProducts,
  totalOrders,
  totalAdminStaff,
  products = [],
  orders = [],
  onViewOrders,
  isLoading = false
}) => {
  // --- REAL CALCULATIONS ---

  // Calculate total revenue from completed orders
  const revenue = useMemo(() => {
    return orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
  }, [orders]);

  // Identify low stock items (under 10)
  const lowStockItems = useMemo(() => {
    return products
      .filter(p => (p.stock_quantity ?? 50) < 10)
      .sort((a, b) => (a.stock_quantity ?? 0) - (b.stock_quantity ?? 0));
  }, [products]);

  // Identify most viewed items
  const mostViewedItems = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
      .slice(0, 5);
  }, [products]);

  // Calculate revenue by category
  const categoryRevenue = useMemo(() => {
    const revenueMap: Record<string, number> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        // We need to find the category for this item's product
        const product = products.find(p => p.name === item.productName);
        const category = product?.category || 'other';
        revenueMap[category] = (revenueMap[category] || 0) + item.subtotal;
      });
    });
    return Object.entries(revenueMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [orders, products]);

  const stats = [
    {
      title: 'Active Inventory',
      value: totalProducts,
      icon: Package,
      color: 'from-blue-600 to-indigo-600',
      change: 'LIVE',
      changeType: 'positive'
    },
    {
      title: 'Order Volume',
      value: totalOrders,
      icon: ShoppingCart,
      color: 'from-emerald-600 to-teal-600',
      change: `+${orders.filter(o => new Date(o.createdAt || '').toDateString() === new Date().toDateString()).length} today`,
      changeType: 'positive'
    },
    {
      title: 'Total Users',
      value: totalAdminStaff,
      icon: Users,
      color: 'from-violet-600 to-purple-600',
      change: 'SYNCED',
      changeType: 'positive'
    },
    {
      title: 'Gross Revenue',
      value: `${revenue.toLocaleString()} AED`,
      icon: TrendingUp,
      color: 'from-rose-600 to-pink-600',
      change: 'TOTAL',
      changeType: 'positive'
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-8 p-6 lg:p-10 max-w-full animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="h-10 w-64 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
            <div className="h-6 w-48 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">
          {[...Array(4)].map((_, i) => <DashboardStatSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          <DashboardListSkeleton />
          <DashboardListSkeleton />
          <DashboardListSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 lg:p-10 max-w-full animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Enterprise <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600">Command</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-base lg:text-lg">
            Real-time shop performance and inventory intelligence.
          </p>
        </div>
        <div className="flex items-center space-x-3 px-4 py-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-sm font-bold text-gray-600 dark:text-gray-300">
          <Clock size={16} className="text-indigo-500" />
          <span className="uppercase tracking-widest font-mono">Synced: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">
        {stats.map((stat, index) => (
          <div key={index} className="group bg-white dark:bg-gray-800 rounded-3xl p-6 lg:p-8 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all duration-500 hover:-translate-y-2">
            <div className="flex items-start justify-between mb-6">
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} shadow-lg shadow-indigo-500/20 transform transition-transform group-hover:rotate-6 group-hover:scale-110`}>
                <stat.icon className="text-white" size={24} />
              </div>
              <div className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-tighter ${
                stat.changeType === 'positive' 
                  ? 'text-emerald-700 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400' 
                  : 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {stat.change}
              </div>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">{stat.title}</p>
              <p className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tighter">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {/* Smart Inventory: Low Stock Alerts */}
        <div className="xl:col-span-1 bg-white dark:bg-gray-800 rounded-3xl p-6 lg:p-8 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-amber-500" size={20} />
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase">Low Stock</h3>
            </div>
            <span className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-black">
              {lowStockItems.length} ITEMS
            </span>
          </div>
          <div className="space-y-4">
            {lowStockItems.length > 0 ? (
              lowStockItems.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border border-transparent hover:border-amber-500/30 transition-all">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[120px]">{item.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-black ${item.stock_quantity === 0 ? 'text-rose-500' : 'text-amber-600'}`}>
                      {item.stock_quantity} left
                    </p>
                    <div className="w-20 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full mt-1 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${item.stock_quantity === 0 ? 'bg-rose-500' : 'bg-amber-500'}`} 
                        style={{ width: `${Math.max(item.stock_quantity || 0, 5) * 10}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <Package className="mx-auto text-gray-400 dark:text-gray-500 mb-4" size={40} />
                <p className="text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest text-sm">Inventory is healthy</p>
              </div>
            )}
          </div>
        </div>

        {/* Popularity Insights */}
        <div className="xl:col-span-1 bg-white dark:bg-gray-800 rounded-3xl p-6 lg:p-8 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-indigo-500" size={20} />
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase">Hot Products</h3>
            </div>
          </div>
          <div className="space-y-4">
            {mostViewedItems.map((item, index) => (
              <div key={item.id} className="flex items-center gap-4 group">
                <div className="text-2xl font-black text-gray-300 dark:text-gray-600 italic group-hover:text-indigo-500 transition-colors">
                  0{index + 1}
                </div>
                <div className="flex-1 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[150px]">{item.name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-[10px] font-black text-indigo-500 uppercase">
                        <Eye size={10} /> {item.views_count || 0} views
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-black text-rose-500 uppercase">
                        <Heart size={10} /> {item.wishlist_count || 0} loves
                      </span>
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400">
                    <TrendingUp size={16} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-700">
             <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Revenue by Category</h4>
             <div className="space-y-3">
               {categoryRevenue.map(([category, amount]) => (
                 <div key={category} className="flex items-center justify-between">
                   <span className="text-sm font-bold text-gray-600 dark:text-gray-400 capitalize">{category}</span>
                   <span className="text-sm font-black text-gray-900 dark:text-white">{amount.toLocaleString()} AED</span>
                 </div>
               ))}
             </div>
          </div>
        </div>

        {/* Recent Orders Overview */}
        <div className="xl:col-span-1 bg-white dark:bg-gray-800 rounded-3xl p-6 lg:p-8 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase">Recent Orders</h3>
          </div>
          <div className="space-y-6">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center space-x-4 group cursor-default">
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-indigo-500 flex-shrink-0 transition-transform group-hover:scale-110">
                  <ShoppingCart size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                    Order #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-xs font-black text-emerald-600 uppercase tracking-tight">
                    +{order.total_amount?.toLocaleString()} AED
                  </p>
                </div>
                <p className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase">
                  {new Date(order.createdAt || '').toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
          <button 
            onClick={onViewOrders}
            className="w-full mt-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-[1.02] transition-transform"
          >
            View All Reports
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
