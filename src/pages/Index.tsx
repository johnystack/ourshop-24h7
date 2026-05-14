
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import ProductCatalog, { Product } from '../components/ProductCatalog';
import Footer from '../components/Footer';
import CartModal from '../components/CartModal';
import ReviewModal from '../components/ReviewModal';
import CheckoutForm from '../components/CheckoutForm';
import Auth from '../pages/Auth';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Index = () => {
  const [showCart, setShowCart] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const { clearCart } = useCart();
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const handleOrderComplete = () => {
    setShowCheckout(false);
    clearCart();
  };

  const handleUpdateReviews = (productId: string, reviews: any[]) => {
    setShowReview(false);
    setReviewProduct(null);
  };

  // Handle auth click - navigate to dashboard based on role if logged in
  const handleAuthClick = () => {
    if (user) {
      if (role === 'super_admin') {
        navigate('/superadmin');
      } else if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setShowAuth(true);
    }
  };

  // Handle successful login - redirect to appropriate dashboard
  const handleLoginSuccess = (role: 'user' | 'admin' | 'super_admin') => {
    setShowAuth(false);
    
    if (role === 'super_admin') {
      navigate('/superadmin');
    } else if (role === 'admin') {
      navigate('/admin');
    } else {
      // For users, check if they came from cart and redirect to checkout
      const wasFromCart = localStorage.getItem('redirectToCheckout');
      if (wasFromCart) {
        localStorage.removeItem('redirectToCheckout');
        setShowCheckout(true);
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-red-50 dark:from-purple-900 dark:to-red-900">
      <Header 
        onCartClick={() => setShowCart(true)} 
        onAuthClick={handleAuthClick}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />
      <Hero />
      <ProductCatalog 
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />
      
      <CartModal 
        isOpen={showCart} 
        onClose={() => setShowCart(false)}
        onAuthRequired={() => {
          setShowCart(false);
          localStorage.setItem('redirectToCheckout', 'true');
          setShowAuth(true);
        }}
      />
      
      {reviewProduct && (
        <ReviewModal
          isOpen={showReview}
          onClose={() => {
            setShowReview(false);
            setReviewProduct(null);
          }}
          product={reviewProduct}
          onUpdateReviews={handleUpdateReviews}
        />
      )}
      
      <CheckoutForm
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        onBack={() => {
          setShowCheckout(false);
          setShowCart(true);
        }}
      />

      <Auth
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default Index;
