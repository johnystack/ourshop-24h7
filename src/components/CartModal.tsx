
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CheckoutForm from './CheckoutForm';
import DeliveryFeeNotice from './DeliveryFeeNotice';
import { ScrollArea } from './ui/scroll-area';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthRequired?: () => void;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose, onAuthRequired }) => {
  const { items, updateQuantity, removeFromCart, total, clearCart } = useCart();
  const { user } = useAuth();
  const [showCheckout, setShowCheckout] = useState(false);
  const [showDeliveryNotice, setShowDeliveryNotice] = useState(false);

  if (!isOpen) return null;

  if (showCheckout) {
    return (
      <CheckoutForm 
        isOpen={isOpen}
        onClose={() => {
          setShowCheckout(false);
          onClose();
        }}
        onBack={() => setShowCheckout(false)}
      />
    );
  }

  const handleProceedToCheckout = () => {
    if (!user) {
      onClose(); // Close cart modal
      onAuthRequired?.(); // Trigger auth modal
      return;
    }
    setShowDeliveryNotice(true);
  };

  const handleDeliveryNoticeClose = () => {
    setShowDeliveryNotice(false);
    setShowCheckout(true);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-4xl h-full max-h-[95vh] sm:max-h-[85vh] flex flex-col animate-scale-in shadow-2xl border border-violet-200 dark:border-violet-800">
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-4 sm:p-6 flex items-center justify-between flex-shrink-0 rounded-t-2xl">
            <h2 className="text-xl sm:text-2xl font-bold">Your Cart</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          
          <div className="flex-1 overflow-hidden">
            {items.length === 0 ? (
              <div className="text-center py-12 px-6">
                <div className="text-6xl mb-4">🛒</div>
                <p className="text-gray-600 dark:text-gray-300 text-lg">Your cart is empty</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">Start shopping to add items!</p>
              </div>
            ) : (
              <ScrollArea className="h-full">
                <div className="p-4 sm:p-6 space-y-4">
                  {items.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-violet-100 dark:border-violet-800/30">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full sm:w-16 h-32 sm:h-16 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <h3 className="font-semibold text-gray-800 dark:text-white mb-1 text-sm sm:text-base">{item.name}</h3>
                        <p className="text-violet-600 dark:text-violet-400 font-bold text-lg">{item.price.toFixed(2)} AED</p>
                      </div>
                      <div className="flex items-center justify-between w-full sm:w-auto sm:flex-col sm:space-y-2">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="bg-violet-200 dark:bg-violet-900/40 hover:bg-violet-300 dark:hover:bg-violet-900/60 rounded-full w-8 h-8 flex items-center justify-center font-bold text-violet-700 dark:text-violet-300 text-sm"
                          >
                            -
                          </button>
                          <span className="font-semibold text-lg w-8 text-center text-gray-800 dark:text-white">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="bg-violet-200 dark:bg-violet-900/40 hover:bg-violet-300 dark:hover:bg-violet-900/60 rounded-full w-8 h-8 flex items-center justify-center font-bold text-violet-700 dark:text-violet-300 text-sm"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-700 transition-colors p-1"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
          
          {items.length > 0 && (
            <div className="border-t border-violet-100 dark:border-violet-800/50 p-4 sm:p-6 bg-gray-50 dark:bg-gray-900 flex-shrink-0 rounded-b-2xl">
              <div className="flex flex-col sm:flex-row items-center justify-between mb-4 space-y-2 sm:space-y-0">
                <span className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Total: {total.toFixed(2)} AED</span>
                <button
                  onClick={clearCart}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Clear Cart
                </button>
              </div>
              <button
                onClick={handleProceedToCheckout}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 sm:py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-violet-500/25 transition-all duration-300 text-base sm:text-lg"
              >
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>
      
      <DeliveryFeeNotice
        isOpen={showDeliveryNotice}
        onClose={handleDeliveryNoticeClose}
        total={total}
      />
    </>
  );
};

export default CartModal;
