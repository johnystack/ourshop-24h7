-- Update handle_new_user function to sync with user_roles table
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned_role public.app_role;
BEGIN
  -- Determine the role to assign from metadata
  assigned_role := COALESCE(NEW.raw_user_meta_data->>'role', 'user')::public.app_role;

  -- Insert into profiles
  INSERT INTO public.profiles (id, username, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'phone',
    assigned_role::text
  );

  -- Also insert into user_roles to ensure RLS works correctly for admins/super_admins
  -- This is critical because RLS policies now depend on the user_roles table
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, assigned_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Backfill user_roles from profiles to ensure consistency and fix RLS access for existing admins
-- 1. Sync super_admins
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin'::public.app_role
FROM public.profiles
WHERE role = 'super_admin' OR role = 'super-admin'
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. Sync admins
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM public.profiles
WHERE role = 'admin'
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Sync regular users (ensures consistency with the app_role enum)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'user'::public.app_role
FROM public.profiles
WHERE role = 'user' OR role IS NULL
ON CONFLICT (user_id, role) DO NOTHING;
