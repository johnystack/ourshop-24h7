import React, { useState, useEffect } from 'react';
import { AdminStaff } from '../../types/admin';
import { supabase } from '../../integrations/supabase/client';
import AdminDashboard from './AdminDashboard';
import AdminProfile from './AdminProfile';
import AdminSidebar from './AdminSidebar';
import { Shield, X } from 'lucide-react';
import ProductManagement from './ProductManagement';
import OrdersManagement from './OrdersManagement';
import SalesManagement from './SalesManagement';
import { UserRolesManagement } from './UserRolesManagement';
import { useQuery } from '@tanstack/react-query';
import { ProductService } from '../../services/productService';
import { OrderService } from '../../services/orderService';
import { Product } from '../ProductCatalog';
import { useAuth } from '../../context/AuthContext';

interface AdminPanelProps {
  onBackToCatalog: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({
  onBackToCatalog
}) => {
  const { user, role, loading: authLoading, signOut } = useAuth();
  const [currentAdmin, setCurrentAdmin] = useState<AdminStaff | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'products' | 'orders' | 'sales' | 'users' | 'profile'>('dashboard');
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!user && (role === 'admin' || role === 'super_admin');

  // Fetch products from database for admin dashboard
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: ProductService.getProducts,
    enabled: isAuthenticated
  });

  // Fetch orders from database for admin dashboard
  const { data: orders = [], refetch: refetchOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: OrderService.getAllOrders,
    enabled: isAuthenticated,
    refetchInterval: 30000 // Refetch every 30 seconds to get latest orders
  });

  // Fetch all profiles count for dashboard
  const { data: profilesCount = 0, isLoading: profilesLoading } = useQuery({
    queryKey: ['admin-profiles-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: isAuthenticated
  });

  const isDashboardLoading = productsLoading || ordersLoading || profilesLoading;

  useEffect(() => {
    const fetchAdminProfile = async () => {
      if (user && isAuthenticated) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (profile) {
          const admin: AdminStaff = {
            id: profile.id,
            username: profile.username || '',
            email: user.email || '',
            fullName: profile.full_name || '',
            role: role as 'super_admin' | 'admin',
            isActive: profile.is_active,
            createdAt: profile.created_at,
            lastLogin: profile.updated_at
          };
          setCurrentAdmin(admin);
        }
      }
    };

    fetchAdminProfile();
  }, [user, role, isAuthenticated]);

  const handleLogout = async () => {
    await signOut();
    setCurrentAdmin(null);
  };

  const handleViewChange = (view: 'dashboard' | 'products' | 'orders' | 'sales' | 'users' | 'profile') => {
    setCurrentView(view);
  };

  const handleAddProduct = async (product: Omit<Product, 'id' | 'rating' | 'reviews'>) => {
    try {
      await ProductService.addProduct(product);
    } catch (error) {
      setError('Error adding product: ' + (error as Error).message);
    }
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    try {
      await ProductService.updateProduct(updatedProduct);
    } catch (error) {
      setError('Error updating product: ' + (error as Error).message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await ProductService.deleteProduct(id);
      } catch (error) {
        setError('Error deleting product: ' + (error as Error).message);
      }
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 font-bold uppercase tracking-widest">Initialising Core...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="text-center space-y-8 max-w-md bg-white dark:bg-gray-900 p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-600 to-rose-600 rounded-3xl flex items-center justify-center shadow-xl shadow-indigo-500/20 rotate-3">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight uppercase">
              Access Denied
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Elevated privileges are required to access this terminal.
            </p>
          </div>
          <button
            onClick={onBackToCatalog}
            className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-transform shadow-lg shadow-gray-500/20"
          >
            Return to Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col lg:flex-row font-sans selection:bg-indigo-500 selection:text-white">
      {error && (
        <div className="fixed top-6 right-6 bg-rose-600 text-white px-6 py-3 rounded-2xl shadow-2xl z-[100] max-w-sm animate-in slide-in-from-right duration-500 flex items-center justify-between gap-4 border border-white/20 backdrop-blur-md">
          <p className="text-sm font-bold tracking-wide">{error}</p>
          <button onClick={() => setError(null)} className="hover:rotate-90 transition-transform p-1">
            <X size={18} />
          </button>
        </div>
      )}

      <AdminSidebar
        currentAdmin={currentAdmin}
        currentView={currentView}
        onViewChange={handleViewChange}
        onLogout={handleLogout}
        onBackToCatalog={onBackToCatalog}
      />

      <div className="flex-1 order-1 lg:order-2 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto min-h-screen">
          {currentView === 'dashboard' && (
            <AdminDashboard
              totalProducts={products.length}
              totalOrders={orders.length}
              totalAdminStaff={profilesCount} 
              products={products}
              orders={orders}
              onViewOrders={() => setCurrentView('orders')}
              isLoading={isDashboardLoading}
            />
          )}

          {currentView === 'orders' && (
            <div className="p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <OrdersManagement orders={orders} onRefetchOrders={refetchOrders} />
            </div>
          )}

          {currentView === 'sales' && (
            <div className="p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <SalesManagement orders={orders} />
            </div>
          )}

          {currentView === 'profile' && (
            <div className="p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <AdminProfile currentAdmin={currentAdmin} />
            </div>
          )}

          {currentView === 'products' && (
            <div className="p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <ProductManagement
                products={products}
                onUpdateProduct={handleUpdateProduct}
                onAddProduct={handleAddProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            </div>
          )}

          {currentView === 'users' && role === 'super_admin' && (
            <div className="p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <UserRolesManagement />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
