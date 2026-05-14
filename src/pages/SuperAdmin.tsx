import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../integrations/supabase/client';
import AdminPanel from '../components/admin/AdminPanel';
import { Crown } from 'lucide-react';

const SuperAdmin = () => {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/');
      } else if (role === 'super_admin') {
        // Correct access
      } else if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, role, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900 dark:to-orange-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Crown className="w-16 h-16 mx-auto text-yellow-500 animate-pulse" />
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="text-muted-foreground">Verifying Super Admin Access...</p>
        </div>
      </div>
    );
  }

  if (role !== 'super_admin') {
    return null;
  }

  return <AdminPanel onBackToCatalog={() => navigate('/')} />;
};

export default SuperAdmin;
