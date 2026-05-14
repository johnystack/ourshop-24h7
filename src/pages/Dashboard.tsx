import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserDashboard from '../components/UserDashboard';
import Header from '../components/Header';
import Footer from '../components/Footer';

const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect to home if not logged in - ONLY after loading is finished
  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-red-50 dark:from-purple-900 dark:to-red-900">
      <Header 
        onCartClick={() => {}} 
        onAuthClick={() => navigate('/dashboard')}
      />
      <UserDashboard
        isOpen={true}
        onClose={() => navigate('/')}
      />
      <Footer />
    </div>
  );
};

export default Dashboard;
