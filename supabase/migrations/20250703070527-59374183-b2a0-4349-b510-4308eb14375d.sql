
-- Add RLS policies to allow admin users to view and manage orders
CREATE POLICY "Admins can view all orders" 
  ON public.orders 
  FOR SELECT 
  USING (public.is_admin_user(auth.uid()));

CREATE POLICY "Admins can update orders" 
  ON public.orders 
  FOR UPDATE 
  USING (public.is_admin_user(auth.uid()));

-- Add RLS policies to allow admin users to view order items
CREATE POLICY "Admins can view all order items" 
  ON public.order_items 
  FOR SELECT 
  USING (public.is_admin_user(auth.uid()));
