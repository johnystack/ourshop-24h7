
import React, { useState } from 'react';
import { Package, Eye, Truck, CheckCircle, XCircle, Clock, Edit } from 'lucide-react';
import { Order, OrderService } from '../../services/orderService';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { useToast } from '@/hooks/use-toast';

interface OrdersManagementProps {
  orders: Order[];
  onRefetchOrders?: () => void;
}

const OrdersManagement: React.FC<OrdersManagementProps> = ({ orders, onRefetchOrders }) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const { toast } = useToast();

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing':
        return <Package className="w-4 h-4 text-blue-500" />;
      case 'shipped':
        return <Truck className="w-4 h-4 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'processing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'delivered':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const filteredOrders = orders.filter(order => 
    statusFilter === 'all' || order.status.toLowerCase() === statusFilter
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED'
    }).format(amount);
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      await OrderService.updateOrderStatus(orderId, newStatus);
      
      // Update the selected order if it's the one being updated
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      
      // Refresh orders list
      if (onRefetchOrders) {
        onRefetchOrders();
      }
      
      toast({
        title: "Order Status Updated",
        description: `Order status has been changed to ${newStatus.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({
        title: "Error",
        description: "Failed to update order status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getStatusActions = (order: Order) => {
    const currentStatus = order.status.toLowerCase();
    const actions = [];

    if (currentStatus === 'pending') {
      actions.push({ label: 'Approve', status: 'processing', color: 'bg-blue-500 hover:bg-blue-600' });
      actions.push({ label: 'Cancel', status: 'cancelled', color: 'bg-red-500 hover:bg-red-600' });
    } else if (currentStatus === 'processing') {
      actions.push({ label: 'Ship', status: 'shipped', color: 'bg-purple-500 hover:bg-purple-600' });
      actions.push({ label: 'Cancel', status: 'cancelled', color: 'bg-red-500 hover:bg-red-600' });
    } else if (currentStatus === 'shipped') {
      actions.push({ label: 'Mark Delivered', status: 'delivered', color: 'bg-green-500 hover:bg-green-600' });
    }

    return actions;
  };

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-200">Orders Management</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm lg:text-base">Manage and track all customer orders</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-800 dark:text-white text-sm"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[100px]">Order ID</TableHead>
                <TableHead className="min-w-[150px]">Customer</TableHead>
                <TableHead className="min-w-[100px]">Date</TableHead>
                <TableHead className="min-w-[120px]">Status</TableHead>
                <TableHead className="min-w-[100px]">Total</TableHead>
                <TableHead className="min-w-[100px]">Payment</TableHead>
                <TableHead className="min-w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-sm">
                    #{order.id.slice(0, 8)}
                  </TableCell>
                  <TableCell>
                    <div className="min-w-0">
                      <div className="font-medium truncate">{order.customerName}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{order.customerEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="flex flex-col">
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(order.status)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(order.status)}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(order.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm truncate">{order.paymentMethod}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 p-1"
                        title="View Details & Update Status"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {filteredOrders.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No orders found for the selected filter.
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="p-4 lg:p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white">
                  Order Details #{selectedOrder.id.slice(0, 8)}
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-4 lg:p-6 space-y-6">
              {/* Customer Information */}
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 uppercase text-xs tracking-widest">Customer Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Name:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">{selectedOrder.customerName}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Email:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100 break-all">{selectedOrder.customerEmail}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Phone:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">{selectedOrder.customerPhone}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Order Date:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">{new Date(selectedOrder.createdAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* Shipping Information */}
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 uppercase text-xs tracking-widest">Shipping Address</h4>
                <div className="text-sm space-y-1 text-gray-800 dark:text-gray-200">
                  <div className="font-medium">{selectedOrder.shippingAddress}</div>
                  <div className="font-medium">{selectedOrder.shippingCity}, {selectedOrder.shippingZip}</div>
                  <div className="font-medium">{selectedOrder.shippingCountry}</div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 uppercase text-xs tracking-widest">Order Items</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map(item => (
                    <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-transparent dark:border-gray-600">
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-gray-900 dark:text-white truncate">{item.productName}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {formatCurrency(item.productPrice)} × {item.quantity}
                        </div>
                      </div>
                      <div className="font-black text-gray-900 dark:text-indigo-400 ml-4">
                        {formatCurrency(item.subtotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Information */}
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 uppercase text-xs tracking-widest">Payment Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Method:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">{selectedOrder.paymentMethod}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Reference:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100 break-all">{selectedOrder.paymentReference || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Status:</span>
                    <div className="flex items-center space-x-2 mt-1">
                      {getStatusIcon(selectedOrder.status)}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${getStatusBadgeColor(selectedOrder.status)}`}>
                        {selectedOrder.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Total Amount:</span>
                    <div className="font-black text-xl text-indigo-600 dark:text-indigo-400">{formatCurrency(selectedOrder.totalAmount)}</div>
                  </div>
                </div>
              </div>

              {/* Order Status Management */}
              {selectedOrder.status.toLowerCase() !== 'delivered' && selectedOrder.status.toLowerCase() !== 'cancelled' && (
                <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4 uppercase text-xs tracking-widest">Update Order Status</h4>
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                    {getStatusActions(selectedOrder).map((action) => (
                      <button
                        key={action.status}
                        onClick={() => handleStatusUpdate(selectedOrder.id, action.status)}
                        disabled={isUpdatingStatus}
                        className={`px-4 py-2.5 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 flex-1 sm:flex-none ${action.color}`}
                      >
                        {isUpdatingStatus ? 'Updating...' : action.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersManagement;
