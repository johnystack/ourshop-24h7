
import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart,
  Users, 
  User, 
  LogOut, 
  ArrowLeft,
  TrendingUp,
  Shield,
  UserCircle
} from 'lucide-react';
import { AdminStaff } from '../../services/adminAuthService';
import { useNavigate } from 'react-router-dom';

interface AdminSidebarProps {
  currentAdmin: AdminStaff | null;
  currentView: 'dashboard' | 'products' | 'orders' | 'sales' | 'users' | 'profile';
  onViewChange: (view: 'dashboard' | 'products' | 'orders' | 'sales' | 'users' | 'profile') => void;
  onLogout: () => void;
  onBackToCatalog: () => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentAdmin,
  currentView,
  onViewChange,
  onLogout,
  onBackToCatalog
}) => {
  const navigate = useNavigate();
  const menuItems = [
    {
      id: 'dashboard' as const,
      label: 'Overview',
      icon: LayoutDashboard,
      show: true
    },
    {
      id: 'products' as const,
      label: 'Inventory',
      icon: Package,
      show: true
    },
    {
      id: 'orders' as const,
      label: 'Orders',
      icon: ShoppingCart,
      show: true
    },
    {
      id: 'sales' as const,
      label: 'Analytics',
      icon: TrendingUp,
      show: true
    },
    {
      id: 'users' as const,
      label: 'System Access',
      icon: Shield,
      show: currentAdmin?.role === 'super_admin'
    },
    {
      id: 'profile' as const,
      label: 'Account',
      icon: User,
      show: true
    }
  ];

  return (
    <div className="w-full lg:w-72 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-200 dark:border-gray-800 shadow-xl order-2 lg:order-1 flex flex-col">
      <div className="p-6 lg:p-8">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20 rotate-3 transition-transform hover:rotate-0">
            <Shield className="text-white" size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-black text-gray-900 dark:text-white text-base lg:text-lg truncate tracking-tight">
              {currentAdmin?.fullName || 'Administrator'}
            </h3>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${currentAdmin?.role === 'super_admin' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
              <p className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest truncate">
                {currentAdmin?.role?.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 lg:px-6 space-y-2 overflow-y-auto">
        {menuItems.filter(item => item.show).map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
              currentView === item.id
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/40 translate-x-1 scale-[1.02]'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <item.icon size={20} className={`flex-shrink-0 transition-transform duration-300 ${currentView === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
            <span className="font-bold tracking-wide">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 lg:p-8 space-y-3 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={() => navigate('/dashboard')}
          className="w-full flex items-center space-x-3 px-4 py-3 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-2xl transition-all duration-300 font-bold text-sm"
        >
          <UserCircle size={20} className="flex-shrink-0" />
          <span className="truncate uppercase tracking-wider">Store View</span>
        </button>
        
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-2xl transition-all duration-300 font-bold text-sm"
        >
          <LogOut size={20} className="flex-shrink-0" />
          <span className="truncate uppercase tracking-wider">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
