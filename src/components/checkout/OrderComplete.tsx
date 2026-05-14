
import React from 'react';

interface OrderCompleteProps {
  onClose: () => void;
}

const OrderComplete: React.FC<OrderCompleteProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-8 text-center animate-scale-in">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-green-600 mb-4">Order Confirmed!</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Thank you for your order! We'll process it within 24 hours and send you tracking information.
        </p>
        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderComplete;
