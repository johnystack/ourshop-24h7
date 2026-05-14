
-- First, let's create the profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('super-admin', 'admin', 'staff', 'user')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can delete profiles" ON public.profiles;

-- Create policies for profiles table
CREATE POLICY "Users can view their own profile" 
  ON public.profiles 
  FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles 
  FOR UPDATE 
  USING (auth.uid() = id);

-- Super admins can view and manage all profiles
CREATE POLICY "Super admins can view all profiles" 
  ON public.profiles 
  FOR SELECT 
  USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super-admin');

CREATE POLICY "Super admins can insert profiles" 
  ON public.profiles 
  FOR INSERT 
  WITH CHECK ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super-admin');

CREATE POLICY "Super admins can update all profiles" 
  ON public.profiles 
  FOR UPDATE 
  USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super-admin');

CREATE POLICY "Super admins can delete profiles" 
  ON public.profiles 
  FOR DELETE 
  USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super-admin');

-- Create or replace the function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update existing user to be super admin if they exist, or create new one
DO $$
DECLARE
    super_admin_id UUID;
BEGIN
    -- Check if super admin already exists
    SELECT id INTO super_admin_id FROM auth.users WHERE email = 'super@admin.com';
    
    IF super_admin_id IS NULL THEN
        -- Create new super admin user
        INSERT INTO auth.users (
            instance_id,
            id,
            aud,
            role,
            email,
            encrypted_password,
            email_confirmed_at,
            recovery_sent_at,
            last_sign_in_at,
            raw_app_meta_data,
            raw_user_meta_data,
            created_at,
            updated_at,
            confirmation_token,
            email_change,
            email_change_token_new,
            recovery_token
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            gen_random_uuid(),
            'authenticated',
            'authenticated',
            'super@admin.com',
            crypt('superadmin123', gen_salt('bf')),
            now(),
            now(),
            now(),
            '{"provider": "email", "providers": ["email"]}',
            '{"username": "superadmin", "full_name": "Super Administrator", "role": "super-admin"}',
            now(),
            now(),
            '',
            '',
            '',
            ''
        ) RETURNING id INTO super_admin_id;
    END IF;
    
    -- Insert or update profile for super admin
    INSERT INTO public.profiles (id, username, full_name, role, is_active)
    VALUES (super_admin_id, 'superadmin', 'Super Administrator', 'super-admin', true)
    ON CONFLICT (id) DO UPDATE SET
        username = 'superadmin',
        full_name = 'Super Administrator',
        role = 'super-admin',
        is_active = true;
END;
$$;
