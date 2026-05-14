
-- Add RLS policies for admin users to manage products
CREATE POLICY "Admins can insert products" 
  ON public.products 
  FOR INSERT 
  WITH CHECK (public.is_admin_user(auth.uid()));

CREATE POLICY "Admins can update products" 
  ON public.products 
  FOR UPDATE 
  USING (public.is_admin_user(auth.uid()));

CREATE POLICY "Admins can delete products" 
  ON public.products 
  FOR DELETE 
  USING (public.is_admin_user(auth.uid()));
