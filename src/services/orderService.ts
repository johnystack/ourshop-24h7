import { supabase } from './supabaseClient';
import { CartItem } from '../context/CartContext';

export interface OrderData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingCountry: string;
  shippingZip: string;
  paymentMethod: string;
  paymentReference?: string;
  items: CartItem[];
  totalAmount: number;
  userId?: string; // Add userId for proper tracking
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingCountry: string;
  shippingZip: string;
  paymentMethod: string;
  paymentReference: string | null;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
}

export class OrderService {
  // Create a new order
  static async createOrder(orderData: OrderData): Promise<Order> {
    console.log('Creating order in Supabase:', orderData);
    
    // Start a transaction by creating the order first
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name: orderData.customerName,
        customer_email: orderData.customerEmail,
        customer_phone: orderData.customerPhone,
        shipping_address: orderData.shippingAddress,
        shipping_city: orderData.shippingCity,
        shipping_country: orderData.shippingCountry,
        shipping_zip: orderData.shippingZip,
        payment_method: orderData.paymentMethod,
        payment_reference: orderData.paymentReference || null,
        total_amount: orderData.totalAmount,
        status: 'pending',
        user_id: orderData.userId || null
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      throw orderError;
    }

    // Create order items
    const orderItems = orderData.items.map(item => ({
      order_id: order.id,
      product_id: item.id || null, // Handle case where product might not have database ID
      product_name: item.name,
      product_price: item.price,
      quantity: item.quantity,
      subtotal: item.price * item.quantity,
      user_id: order.user_id // Include user_id from the order
    }));

    const { data: createdItems, error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)
      .select();

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      throw itemsError;
    }

    return {
      id: order.id,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      shippingAddress: order.shipping_address,
      shippingCity: order.shipping_city,
      shippingCountry: order.shipping_country,
      shippingZip: order.shipping_zip,
      paymentMethod: order.payment_method,
      paymentReference: order.payment_reference,
      totalAmount: order.total_amount,
      status: order.status,
      createdAt: order.created_at,
      items: createdItems.map(item => ({
        id: item.id,
        productName: item.product_name,
        productPrice: item.product_price,
        quantity: item.quantity,
        subtotal: item.subtotal
      }))
    };
  }

  // Update order status (for payment confirmation)
  static async updateOrderStatus(orderId: string, status: string, paymentReference?: string): Promise<void> {
    console.log('Updating order status:', { orderId, status, paymentReference });
    
    const updateData: any = { 
      status, 
      updated_at: new Date().toISOString() 
    };
    
    if (paymentReference) {
      updateData.payment_reference = paymentReference;
    }

    const { error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId);

    if (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  // Get all orders (for admin)
  static async getAllOrders(): Promise<Order[]> {
    console.log('Fetching all orders from Supabase...');
    
    try {
      const { data: orders, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            id,
            product_name,
            product_price,
            quantity,
            subtotal
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        throw error;
      }

      console.log('Raw orders data:', orders);

      if (!orders || orders.length === 0) {
        console.log('No orders found');
        return [];
      }

      const mappedOrders = orders.map(order => ({
        id: order.id,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        customerPhone: order.customer_phone,
        shippingAddress: order.shipping_address,
        shippingCity: order.shipping_city,
        shippingCountry: order.shipping_country,
        shippingZip: order.shipping_zip,
        paymentMethod: order.payment_method,
        paymentReference: order.payment_reference,
        totalAmount: order.total_amount,
        status: order.status,
        createdAt: order.created_at,
        items: order.order_items.map((item: any) => ({
          id: item.id,
          productName: item.product_name,
          productPrice: item.product_price,
          quantity: item.quantity,
          subtotal: item.subtotal
        }))
      }));

      console.log('Mapped orders:', mappedOrders);
      return mappedOrders;
    } catch (error) {
      console.error('Exception in getAllOrders:', error);
      throw error;
    }
  }

  // Get orders for a specific user
  static async getUserOrders(userId: string): Promise<Order[]> {
    console.log('Fetching orders for user:', userId);
    
    try {
      const { data: orders, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            id,
            product_name,
            product_price,
            quantity,
            subtotal
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user orders:', error);
        throw error;
      }

      if (!orders || orders.length === 0) {
        console.log('No orders found for user');
        return [];
      }

      return orders.map(order => ({
        id: order.id,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        customerPhone: order.customer_phone,
        shippingAddress: order.shipping_address,
        shippingCity: order.shipping_city,
        shippingCountry: order.shipping_country,
        shippingZip: order.shipping_zip,
        paymentMethod: order.payment_method,
        paymentReference: order.payment_reference,
        totalAmount: order.total_amount,
        status: order.status,
        createdAt: order.created_at,
        items: order.order_items.map((item: any) => ({
          id: item.id,
          productName: item.product_name,
          productPrice: item.product_price,
          quantity: item.quantity,
          subtotal: item.subtotal
        }))
      }));
    } catch (error) {
      console.error('Exception in getUserOrders:', error);
      throw error;
    }
  }

  // Get order by ID
  static async getOrderById(orderId: string): Promise<Order | null> {
    console.log('Fetching order by ID:', orderId);
    
    const { data: order, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          product_name,
          product_price,
          quantity,
          subtotal
        )
      `)
      .eq('id', orderId)
      .single();

    if (error) {
      console.error('Error fetching order:', error);
      return null;
    }

    return {
      id: order.id,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      shippingAddress: order.shipping_address,
      shippingCity: order.shipping_city,
      shippingCountry: order.shipping_country,
      shippingZip: order.shipping_zip,
      paymentMethod: order.payment_method,
      paymentReference: order.payment_reference,
      totalAmount: order.total_amount,
      status: order.status,
      createdAt: order.created_at,
      items: order.order_items.map((item: any) => ({
        id: item.id,
        productName: item.product_name,
        productPrice: item.product_price,
        quantity: item.quantity,
        subtotal: item.subtotal
      }))
    };
  }
}
