
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text text-transparent">
              OURSHOP247 Global
            </h3>
            <p className="text-violet-200 leading-relaxed">
              Your trusted 24/7 global marketplace for groceries, electronics, appliances, clothing, and kitchen essentials. Shop anywhere, anytime!
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-violet-300">Categories</h4>
            <ul className="space-y-2 text-violet-200">
              <li><a href="#groceries" className="hover:text-white transition-colors">🥬 Fresh Groceries</a></li>
              <li><a href="#kitchen" className="hover:text-white transition-colors">🍳 Kitchen Utensils</a></li>
              <li><a href="#electronics" className="hover:text-white transition-colors">📱 Electronics</a></li>
              <li><a href="#appliances" className="hover:text-white transition-colors">🏠 Home Appliances</a></li>
              <li><a href="#clothing" className="hover:text-white transition-colors">👕 Clothing</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-violet-300">Services</h4>
            <ul className="space-y-2 text-violet-200">
              <li>24/7 Customer Support</li>
              <li>International Shipping</li>
              <li>Easy Returns & Refunds</li>
              <li>Guest Checkout Available</li>
              <li>Free Delivery (Orders 100+ AED)</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-violet-300">Contact Us</h4>
            <div className="space-y-3 text-violet-200">
              <div>
                <p className="font-medium text-violet-300">📧 Email</p>
                <p>ourshop24h7@gmail.com</p>
                <p>ourshopz4h7@gmail.com</p>
              </div>
              <div>
                <p className="font-medium text-violet-300">📞 Phone</p>
                <p>+237 681000003</p>
                <p>+971 058 501 9459</p>
              </div>
              <div>
                <p className="font-medium text-violet-300">🏪 Shop Location</p>
                <p className="text-sm">Our Shop 247</p>
                <p className="text-sm">Akwa, Bld de la républ...</p>
                <p className="text-sm">Douala, Cameroun</p>
              </div>
              <div>
                <p className="font-medium text-violet-300">🌍 International</p>
                <p>+971 58 501 8459</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-violet-800 mt-12 pt-8 text-center text-violet-200">
          <p>&copy; 2024 OURSHOP247 Global. All rights reserved. | Operating 24/7 Worldwide | Free Delivery on Orders 100+ AED</p>
          <div className="mt-4 text-sm">
            <p>Main: +237 681000003 | International: +971 058 501 9459 | Email: ourshop24h7@gmail.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
