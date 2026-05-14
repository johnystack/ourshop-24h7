-- Fix RLS security issues by enabling RLS on tables that have policies but RLS disabled

-- Enable RLS on auth.users table (this may be managed by Supabase, but trying to fix the warning)
-- Note: We should not modify auth schema tables as they are managed by Supabase
-- This appears to be a false positive from the linter for auth schema tables

-- The real issue is likely with our custom tables, let's ensure RLS is enabled on all our tables
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;