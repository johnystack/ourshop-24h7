
import React, { useState } from 'react';
import { X, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { PaymentService } from '../services/PaymentService';
import { OrderService } from '../services/orderService';
import CheckoutFormFields, { FormData } from './checkout/CheckoutFormFields';
import OrderComplete from './checkout/OrderComplete';
import OrderSummary from './checkout/OrderSummary';
import { Button } from './ui/button';

interface CheckoutFormProps {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ isOpen, onClose, onBack }) => {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    zipCode: '',
    paymentMethod: 'card'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentSuccess = async () => {
    console.log('Payment successful, creating order...');
    
    try {
      // Create order in database with user ID
      const orderData = {
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        shippingAddress: formData.address,
        shippingCity: formData.city,
        shippingCountry: formData.country,
        shippingZip: formData.zipCode,
        paymentMethod: formData.paymentMethod,
        paymentReference: `payment_${Date.now()}`, // Generate a payment reference
        items: items,
        totalAmount: total,
        userId: user?.id // Include user ID for proper tracking
      };

      console.log('Creating order with data:', orderData);
      
      const order = await OrderService.createOrder(orderData);
      console.log('Order created successfully:', order);
      
      setOrderComplete(true);
      clearCart();
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Order creation failed. Please contact support.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentClose = () => {
    console.log('Payment window closed');
    setIsSubmitting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await PaymentService.processPayment(formData.paymentMethod, {
        email: formData.email,
        amount: total,
        name: formData.name,
        phone: formData.phone,
        onSuccess: handlePaymentSuccess,
        onClose: handlePaymentClose
      });
    } catch (error) {
      console.error('Payment processing error:', error);
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  if (orderComplete) {
    return <OrderComplete onClose={onClose} />;
  }

  // Require authentication for checkout
  if (!user) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-8 text-center animate-scale-in">
          <div className="mb-6">
            <ShoppingBag className="w-16 h-16 mx-auto text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Sign In Required
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Please sign in to your account to complete your purchase. This helps us provide better service and order tracking.
            </p>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={onBack}
              className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:shadow-lg transition-all duration-300"
            >
              Sign In / Create Account
            </Button>
            
            <Button 
              variant="outline" 
              onClick={onClose}
              className="w-full"
            >
              Continue Shopping
            </Button>
          </div>
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[98vh] sm:max-h-[90vh] flex flex-col animate-scale-in">
        <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-4 sm:p-6 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg sm:text-2xl font-bold">Secure Checkout</h2>
          <div className="flex space-x-2">
            <button
              onClick={onBack}
              className="text-white hover:bg-white/20 rounded-full px-4 py-2 transition-colors"
            >
              Back
            </button>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        
        <div className="flex flex-col lg:flex-row flex-1 min-h-0">
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <CheckoutFormFields 
                formData={formData}
                onInputChange={handleInputChange}
              />
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50"
              >
                {isSubmitting ? 'Processing Order...' : `Place Order - $${total.toFixed(2)}`}
              </button>
            </form>
          </div>
          
          <OrderSummary items={items} total={total} />
        </div>
      </div>
    </div>
  );
};

export default CheckoutForm;
