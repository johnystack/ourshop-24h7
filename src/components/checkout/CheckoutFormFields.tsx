
import React from 'react';

export interface FormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  zipCode: string;
  paymentMethod: string;
}

interface CheckoutFormFieldsProps {
  formData: FormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

const CheckoutFormFields: React.FC<CheckoutFormFieldsProps> = ({ formData, onInputChange }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">Full Name *</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={onInputChange}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Enter your full name"
          />
        </div>
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">Email *</label>
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={onInputChange}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="your@email.com"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">Phone Number *</label>
        <input
          type="tel"
          name="phone"
          required
          value={formData.phone}
          onChange={onInputChange}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
          placeholder="+237 123 456 789"
        />
      </div>
      
      <div>
        <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">Delivery Address *</label>
        <input
          type="text"
          name="address"
          required
          value={formData.address}
          onChange={onInputChange}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
          placeholder="Street address"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">City *</label>
          <input
            type="text"
            name="city"
            required
            value={formData.city}
            onChange={onInputChange}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="City"
          />
        </div>
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">Country *</label>
          <input
            type="text"
            name="country"
            required
            value={formData.country}
            onChange={onInputChange}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Country"
          />
        </div>
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">ZIP Code *</label>
          <input
            type="text"
            name="zipCode"
            required
            value={formData.zipCode}
            onChange={onInputChange}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="ZIP/Postal Code"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 mb-1">Payment Method</label>
        <select
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={onInputChange}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="card">Credit/Debit Card (Paystack)</option>
          <option value="paypal">PayPal</option>
          <option value="cod">Cash on Delivery</option>
        </select>
      </div>
    </div>
  );
};

export default CheckoutFormFields;
