
import React from 'react';
import { X, Truck } from 'lucide-react';

interface DeliveryFeeNoticeProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
}

const DeliveryFeeNotice: React.FC<DeliveryFeeNoticeProps> = ({ isOpen, onClose, total }) => {
  if (!isOpen) return null;

  const isFreeDelivery = total >= 99;
  const deliveryFee = isFreeDelivery ? 0 : 15;
  const finalTotal = total + deliveryFee;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 animate-scale-in shadow-2xl border border-violet-200 dark:border-violet-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Truck className="text-violet-600 dark:text-violet-400" size={24} />
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Delivery Information</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-xl p-4 border border-violet-200 dark:border-violet-800/50">
            <div className="text-center">
              {isFreeDelivery ? (
                <div>
                  <div className="text-4xl mb-2">🎉</div>
                  <h4 className="text-lg font-bold text-green-600 dark:text-green-400 mb-2">FREE DELIVERY!</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your order qualifies for free delivery because it's 99 AED or more!
                  </p>
                </div>
              ) : (
                <div>
                  <div className="text-4xl mb-2">🚚</div>
                  <h4 className="text-lg font-bold text-orange-600 dark:text-orange-400 mb-2">Delivery Fee Applied</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Orders below 99 AED include a 15 AED delivery charge.
                  </p>
                  <p className="text-xs text-violet-600 dark:text-violet-400 font-medium">
                    Add {(99 - total).toFixed(2)} AED more for FREE delivery!
                  </p>
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
            <div className="space-y-2">
              <div className="flex justify-between text-gray-700 dark:text-gray-300">
                <span>Subtotal:</span>
                <span className="font-medium">{total.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between text-gray-700 dark:text-gray-300">
                <span>Delivery Fee:</span>
                <span className={`font-medium ${isFreeDelivery ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {isFreeDelivery ? 'FREE' : `${deliveryFee} AED`}
                </span>
              </div>
              <div className="border-t dark:border-gray-700 pt-2 flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                <span>Total:</span>
                <span className="text-violet-600 dark:text-violet-400">{finalTotal.toFixed(2)} AED</span>
              </div>
            </div>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
        >
          Continue to Checkout
        </button>
      </div>
    </div>
  );
};

export default DeliveryFeeNotice;
