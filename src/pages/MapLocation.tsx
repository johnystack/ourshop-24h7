
import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';

const MapLocation = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-8 text-center">Our Location</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-600 to-red-600 text-white p-6 rounded-xl">
                <div className="flex items-center mb-4">
                  <MapPin className="mr-3" size={28} />
                  <h2 className="text-2xl font-bold">Main Store Location</h2>
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-semibold">Our Shop 247</p>
                  <p>Akwa, Bld de la république</p>
                  <p>Douala, Cameroun</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center mb-3">
                    <Phone className="text-purple-600 mr-3" size={24} />
                    <h3 className="font-semibold text-gray-800 dark:text-white">Contact</h3>
                  </div>
                  <div className="space-y-1 text-gray-600 dark:text-gray-300">
                    <p>+237 681000003</p>
                    <p>+971 058 501 9459</p>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center mb-3">
                    <Clock className="text-purple-600 mr-3" size={24} />
                    <h3 className="font-semibold text-gray-800 dark:text-white">Hours</h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300">24/7 - Always Open</p>
                </div>
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <Navigation className="text-blue-600 mr-3" size={24} />
                  <h3 className="text-xl font-bold text-blue-800 dark:text-blue-300">Getting Here</h3>
                </div>
                <div className="space-y-3 text-gray-700 dark:text-gray-300">
                  <p><strong>By Car:</strong> Located on Boulevard de la République in the Akwa district</p>
                  <p><strong>Public Transport:</strong> Multiple bus routes serve the Akwa area</p>
                  <p><strong>Landmarks:</strong> Near major commercial centers in downtown Douala</p>
                </div>
              </div>
              
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-6">
                <h3 className="text-xl font-bold text-green-800 dark:text-green-300 mb-4">Services Available</h3>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li>• Pick-up orders available</li>
                  <li>• Local delivery service</li>
                  <li>• Customer service desk</li>
                  <li>• Product demonstrations</li>
                  <li>• Returns and exchanges</li>
                </ul>
              </div>
            </div>
            
            <div className="lg:sticky lg:top-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                <div className="h-96 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="mx-auto mb-4 text-gray-400" size={48} />
                    <p className="text-gray-600 dark:text-gray-400">Interactive Map</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                      Douala, Cameroun<br/>
                      Akwa District
                    </p>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-white">Quick Actions</h3>
                  <div className="space-y-3">
                    <button className="w-full bg-gradient-to-r from-purple-600 to-red-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300">
                      Get Directions
                    </button>
                    <button className="w-full border border-purple-600 text-purple-600 dark:text-purple-400 py-3 rounded-lg font-semibold hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors">
                      Call Store
                    </button>
                  </div>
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

export default MapLocation;
