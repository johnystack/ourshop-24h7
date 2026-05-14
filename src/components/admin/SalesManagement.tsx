
import React, { useState, useMemo } from 'react';
import { Package, TrendingUp, Calendar, Clock, Filter, Eye } from 'lucide-react';
import { Order } from '../../services/orderService';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';

interface SalesManagementProps {
  orders: Order[];
}

interface SalesData {
  productName: string;
  totalQuantitySold: number;
  totalRevenue: number;
  lastSoldDate: string;
  salesCount: number;
}

const SalesManagement: React.FC<SalesManagementProps> = ({ orders }) => {
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  // Process sales data from orders
  const salesData = useMemo(() => {
    const productSales: { [key: string]: SalesData } = {};

    // Filter orders by date
    const filteredOrders = orders.filter(order => {
      if (dateFilter === 'all') return true;
      
      const orderDate = new Date(order.createdAt);
      const today = new Date();
      
      switch (dateFilter) {
        case 'today':
          return orderDate.toDateString() === today.toDateString();
        case 'week':
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          return orderDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          return orderDate >= monthAgo;
        default:
          return true;
      }
    });

    filteredOrders.forEach(order => {
      if (order.status === 'delivered' || order.status === 'completed') {
        order.items.forEach(item => {
          if (!productSales[item.productName]) {
            productSales[item.productName] = {
              productName: item.productName,
              totalQuantitySold: 0,
              totalRevenue: 0,
              lastSoldDate: order.createdAt,
              salesCount: 0
            };
          }

          productSales[item.productName].totalQuantitySold += item.quantity;
          productSales[item.productName].totalRevenue += item.subtotal;
          productSales[item.productName].salesCount += 1;
          
          // Update last sold date if this order is more recent
          if (new Date(order.createdAt) > new Date(productSales[item.productName].lastSoldDate)) {
            productSales[item.productName].lastSoldDate = order.createdAt;
          }
        });
      }
    });

    return Object.values(productSales).sort((a, b) => b.totalQuantitySold - a.totalQuantitySold);
  }, [orders, dateFilter]);

  // Get product sales details
  const getProductSalesDetails = (productName: string) => {
    return orders
      .filter(order => order.status === 'delivered' || order.status === 'completed')
      .filter(order => order.items.some(item => item.productName === productName))
      .map(order => ({
        orderId: order.id,
        customerName: order.customerName,
        date: order.createdAt,
        items: order.items.filter(item => item.productName === productName),
        totalAmount: order.items
          .filter(item => item.productName === productName)
          .reduce((sum, item) => sum + item.subtotal, 0)
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED'
    }).format(amount);
  };

  const totalSales = salesData.reduce((sum, item) => sum + item.totalQuantitySold, 0);
  const totalRevenue = salesData.reduce((sum, item) => sum + item.totalRevenue, 0);

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-200">Sales Management</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Track product sales and performance</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-800 dark:text-white text-sm"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 lg:p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 shadow-lg">
              <Package className="text-white" size={20} />
            </div>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Products Sold</p>
            <p className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-200">{totalSales}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 lg:p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg">
              <TrendingUp className="text-white" size={20} />
            </div>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Revenue</p>
            <p className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-200">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 lg:p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-violet-500 shadow-lg">
              <Package className="text-white" size={20} />
            </div>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Unique Products</p>
            <p className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-200">{salesData.length}</p>
          </div>
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-left">Product Name</TableHead>
                <TableHead className="text-center">Quantity Sold</TableHead>
                <TableHead className="text-center">Revenue</TableHead>
                <TableHead className="text-center">Sales Count</TableHead>
                <TableHead className="text-center">Last Sold</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      <Package size={16} className="text-gray-500" />
                      <span className="truncate">{item.productName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center font-semibold text-blue-600">
                    {item.totalQuantitySold}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-green-600">
                    {formatCurrency(item.totalRevenue)}
                  </TableCell>
                  <TableCell className="text-center">
                    {item.salesCount}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    <div className="flex flex-col items-center space-y-1">
                      <div className="flex items-center space-x-1">
                        <Calendar size={12} className="text-gray-400" />
                        <span>{new Date(item.lastSoldDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={12} className="text-gray-400" />
                        <span>{new Date(item.lastSoldDate).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <button
                      onClick={() => setSelectedProduct(item.productName)}
                      className="text-blue-600 hover:text-blue-800 p-1"
                      title="View Sales Details"
                    >
                      <Eye size={16} />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {salesData.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No sales data found for the selected time period.
          </div>
        )}
      </div>

      {/* Product Sales Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Sales Details: {selectedProduct}
                </h3>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                {getProductSalesDetails(selectedProduct).map((sale, index) => (
                  <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Order #{sale.orderId.slice(0, 8)}</span>
                        <span className="text-sm font-medium">{sale.customerName}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar size={12} />
                          <span>{new Date(sale.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock size={12} />
                          <span>{new Date(sale.date).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {sale.items.map((item, itemIndex) => (
                        <div key={itemIndex} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                          <div>
                            <span className="font-medium">{item.productName}</span>
                            <div className="text-sm text-gray-500">
                              {formatCurrency(item.productPrice)} × {item.quantity}
                            </div>
                          </div>
                          <div className="font-semibold">
                            {formatCurrency(item.subtotal)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 text-right">
                      <span className="font-semibold">Total: {formatCurrency(sale.totalAmount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesManagement;
