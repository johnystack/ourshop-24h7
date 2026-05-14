import React, { useState, useEffect } from 'react';
import { X, Package, Star, Calendar, CreditCard, MapPin, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { OrderService, Order } from '../services/orderService';
import { ReviewService } from '../services/reviewService';
import { Review } from './ProductCatalog';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface UserDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ isOpen, onClose }) => {
  const { user, signOut, role } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && user) {
      loadUserData();
    }
  }, [isOpen, user]);

  const loadUserData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Load user orders
      const userOrders = await OrderService.getUserOrders(user.id);
      setOrders(userOrders);

      // Load user reviews using user ID
      const userReviews = await ReviewService.getUserReviews(user.id);
      setReviews(userReviews);
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      onClose();
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'processing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">My Account</h2>
            <p className="text-white/80">Manage your orders and preferences</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="p-6">
            <Tabs defaultValue="orders" className="space-y-6">
...
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="orders">My Orders</TabsTrigger>
                <TabsTrigger value="reviews">My Reviews</TabsTrigger>
                <TabsTrigger value="account">Account</TabsTrigger>
              </TabsList>

              {/* Orders Tab */}
              <TabsContent value="orders" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Order History</CardTitle>
                    <CardDescription>Track all your purchases and order status</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {loading ? (
                      <div className="text-center py-8 text-muted-foreground">Loading orders...</div>
                    ) : orders.length > 0 ? (
                      orders.map((order) => (
                        <Card key={order.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="font-semibold">Order #{order.id.slice(0, 8)}</h4>
                                <p className="text-sm text-muted-foreground flex items-center mt-1">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  {formatDate(order.createdAt)}
                                </p>
                              </div>
                              <div className="text-right">
                                <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                                <p className="font-semibold mt-1">{formatCurrency(order.totalAmount)}</p>
                              </div>
                            </div>
                            
                            <Separator className="my-3" />
                            
                            <div className="space-y-2">
                              <h5 className="font-medium">Items:</h5>
                              {order.items.map((item) => (
                                <div key={item.id} className="flex justify-between text-sm">
                                  <span>{item.productName} x{item.quantity}</span>
                                  <span>{formatCurrency(item.subtotal)}</span>
                                </div>
                              ))}
                            </div>
                            
                            <Separator className="my-3" />
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              <div>
                                <p className="flex items-center text-muted-foreground">
                                  <MapPin className="h-4 w-4 mr-1" />
                                  {order.shippingAddress}, {order.shippingCity}
                                </p>
                                <p className="flex items-center text-muted-foreground mt-1">
                                  <Phone className="h-4 w-4 mr-1" />
                                  {order.customerPhone}
                                </p>
                              </div>
                              <div>
                                <p className="flex items-center text-muted-foreground">
                                  <CreditCard className="h-4 w-4 mr-1" />
                                  {order.paymentMethod}
                                </p>
                                <p className="flex items-center text-muted-foreground mt-1">
                                  <Mail className="h-4 w-4 mr-1" />
                                  {order.customerEmail}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium">No orders yet</h3>
                        <p className="text-muted-foreground">When you make a purchase, it will appear here.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Reviews Tab */}
              <TabsContent value="reviews" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>My Reviews</CardTitle>
                    <CardDescription>Reviews you've written for products</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {loading ? (
                      <div className="text-center py-8 text-muted-foreground">Loading reviews...</div>
                    ) : reviews.length > 0 ? (
                      reviews.map((review) => (
                        <Card key={review.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <div className="flex text-yellow-400">
                                  {[...Array(5)].map((_, i) => (
                                    <Star 
                                      key={i} 
                                      className={`h-4 w-4 ${i < review.rating ? 'fill-current' : ''}`} 
                                    />
                                  ))}
                                </div>
                                <span className="text-sm text-muted-foreground">{review.rating}/5</span>
                              </div>
                              <span className="text-sm text-muted-foreground">{review.date}</span>
                            </div>
                            <p className="text-sm">{review.comment}</p>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium">No reviews yet</h3>
                        <p className="text-muted-foreground">Share your thoughts on products you've purchased.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Account Tab */}
              <TabsContent value="account" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>Your account details and settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Email</label>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">{user?.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Full Name</label>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {user?.user_metadata?.full_name || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Member Since</label>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {user?.created_at ? formatDate(user.created_at) : 'Unknown'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Account Status</label>
                        <div className="mt-1">
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>
                        </div>
                      </div>
                    </div>
                    
                    <Separator className="my-6" />
                    
                    <div className="flex justify-end">
                      <Button variant="destructive" onClick={handleSignOut} className="w-full sm:w-auto">
                        Sign Out
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;