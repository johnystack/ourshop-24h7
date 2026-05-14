-- Migration to fix role naming consistency and update constraints
-- This changes 'super-admin' to 'super_admin' to match the app_role enum

-- 1. Update existing data in profiles table
UPDATE public.profiles 
SET role = 'super_admin' 
WHERE role = 'super-admin';

-- 2. Drop the old check constraint if it exists (names might vary, but usually it's profiles_role_check)
DO $$ 
BEGIN 
    ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
EXCEPTION 
    WHEN undefined_object THEN 
        NULL; 
END $$;

-- 3. Add the corrected check constraint
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('super_admin', 'admin', 'staff', 'user'));

-- 4. Ensure all user_roles also match
UPDATE public.user_roles 
SET role = 'super_admin'::public.app_role 
WHERE role::text = 'super-admin';
