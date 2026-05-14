-- Update existing orders to include user_id where possible
-- This migration ensures orders are properly linked to authenticated users

-- Add user_id to orders table if not already exists (it already exists based on schema)
-- Just need to ensure it's properly indexed for performance
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);

-- Add user_id to order_items table to track which user made each item purchase
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_order_items_user_id ON public.order_items(user_id);

-- Update RLS policies for order_items to allow users to see their own items
CREATE POLICY IF NOT EXISTS "Users can view their own order items" 
ON public.order_items 
FOR SELECT 
USING (auth.uid() = user_id);

-- Update the reviews table to include user_id for proper user tracking
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews(user_id);

-- Update RLS policies for reviews to allow users to see their own reviews
CREATE POLICY IF NOT EXISTS "Users can view their own reviews" 
ON public.reviews 
FOR SELECT 
USING (auth.uid() = user_id);

-- Allow users to insert their own reviews
CREATE POLICY IF NOT EXISTS "Users can insert their own reviews" 
ON public.reviews 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);