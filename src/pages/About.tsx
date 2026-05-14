
import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const About = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-8">About OURSHOP Global</h1>
          
          <div className="prose max-w-none">
            <div className="bg-gradient-to-r from-purple-600 to-red-600 text-white p-8 rounded-xl mb-8">
              <h2 className="text-2xl font-bold mb-4">Your 24/7 Global Shopping Partner</h2>
              <p className="text-lg">
                OURSHOP Global is your trusted worldwide marketplace, operating around the clock to bring you everything you need - from fresh groceries to cutting-edge electronics, premium appliances to trendy clothing.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg border border-transparent dark:border-gray-700">
                <h3 className="text-xl font-bold mb-4 text-purple-600 dark:text-purple-400">Our Mission</h3>
                <p className="text-gray-700 dark:text-gray-200 leading-relaxed">
                  To provide seamless, convenient shopping experiences to customers worldwide, delivering quality products with exceptional service 24 hours a day, 7 days a week.
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg border border-transparent dark:border-gray-700">
                <h3 className="text-xl font-bold mb-4 text-purple-600 dark:text-purple-400">Why Choose Us?</h3>
                <ul className="text-gray-700 dark:text-gray-200 space-y-2">
                  <li className="flex items-center gap-2">• <span className="font-medium">No account required - shop as guest</span></li>
                  <li className="flex items-center gap-2">• <span className="font-medium">24/7 customer support</span></li>
                  <li className="flex items-center gap-2">• <span className="font-medium">Global shipping available</span></li>
                  <li className="flex items-center gap-2">• <span className="font-medium">Quality guaranteed products</span></li>
                  <li className="flex items-center gap-2">• <span className="font-medium">Secure payment processing</span></li>
                </ul>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border border-transparent dark:border-gray-700">
              <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Our Story</h3>
              <p className="text-gray-700 dark:text-gray-200 mb-4 leading-relaxed">
                Founded with the vision of making quality products accessible to everyone, everywhere, OURSHOP Global has grown from a small local business to an international marketplace serving customers across the globe.
              </p>
              <p className="text-gray-700 dark:text-gray-200 leading-relaxed">
                We believe shopping should be simple, secure, and convenient. That's why we've eliminated unnecessary barriers like mandatory account creation, while maintaining the highest standards of service and product quality.
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;
