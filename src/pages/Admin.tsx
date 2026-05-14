import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../integrations/supabase/client';
import AdminPanel from '../components/admin/AdminPanel';
import { Shield } from 'lucide-react';

const Admin = () => {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/');
      } else if (role !== 'admin' && role !== 'super_admin') {
        navigate('/dashboard');
      }
    }
  }, [user, role, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (role !== 'admin' && role !== 'super_admin') {
    return null;
  }

  return <AdminPanel onBackToCatalog={() => navigate('/')} />;
};

export default Admin;
