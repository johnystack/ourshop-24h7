
import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';

const OrderRules = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-8 text-center">Order Rules & Policies</h1>
          
          <div className="space-y-8">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <CheckCircle className="text-green-600 mr-3" size={24} />
                <h2 className="text-2xl font-bold text-green-800 dark:text-green-300">Ordering Guidelines</h2>
              </div>
              <ul className="space-y-3 text-gray-700 dark:text-gray-200">
                <li className="flex items-start gap-2">• <span className="font-medium">No account registration required - shop as a guest</span></li>
                <li className="flex items-start gap-2">• <span className="font-medium">Minimum order value: $10 USD</span></li>
                <li className="flex items-start gap-2">• <span className="font-medium">Free delivery on orders above $100 USD</span></li>
                <li className="flex items-start gap-2">• <span className="font-medium">All prices are displayed in USD</span></li>
                <li className="flex items-start gap-2">• <span className="font-medium">Orders are processed within 2-4 hours during business hours</span></li>
              </ul>
            </div>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <Clock className="text-blue-600 mr-3" size={24} />
                <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300">Delivery Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Local Delivery (Douala, Cameroon)</h3>
                  <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                    <li>• Same day delivery available</li>
                    <li>• Delivery time: 2-6 hours</li>
                    <li>• Delivery fee: $5 USD</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">International Delivery</h3>
                  <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                    <li>• Standard: 5-10 business days</li>
                    <li>• Express: 2-5 business days</li>
                    <li>• Delivery fees vary by location</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <AlertCircle className="text-yellow-600 mr-3" size={24} />
                <h2 className="text-2xl font-bold text-yellow-800 dark:text-yellow-300">Payment & Security</h2>
              </div>
              <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                <li>• We accept credit/debit cards via Paystack</li>
                <li>• PayPal payments available</li>
                <li>• Cash on delivery for local orders</li>
                <li>• All transactions are encrypted and secure</li>
                <li>• Payment is processed after order confirmation</li>
              </ul>
            </div>
            
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <XCircle className="text-red-600 mr-3" size={24} />
                <h2 className="text-2xl font-bold text-red-800 dark:text-red-300">Cancellation & Returns</h2>
              </div>
              <div className="space-y-4 text-gray-700 dark:text-gray-300">
                <div>
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Order Cancellation</h3>
                  <ul className="space-y-2">
                    <li>• Orders can be cancelled within 30 minutes of placement</li>
                    <li>• Contact us immediately at +237 681000003</li>
                    <li>• Full refund if cancelled before processing</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Returns Policy</h3>
                  <ul className="space-y-2">
                    <li>• 7-day return policy for most items</li>
                    <li>• Items must be in original condition</li>
                    <li>• Fresh groceries and perishables are non-returnable</li>
                    <li>• Return shipping costs apply unless item is defective</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-purple-800 dark:text-purple-300 mb-4">Customer Support</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Our customer support team is available 24/7 to assist you with any questions or concerns.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-gray-800 dark:text-white">Phone Support:</p>
                  <p className="text-gray-700 dark:text-gray-300">+237 681000003</p>
                  <p className="text-gray-700 dark:text-gray-300">+971 058 501 9459</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-white">Email Support:</p>
                  <p className="text-gray-700 dark:text-gray-300">ourshop24h7@gmail.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderRules;
