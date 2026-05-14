-- Update the existing super admin user's password
-- First, update auth.users with a new password hash for super@admin.com
UPDATE auth.users 
SET encrypted_password = crypt('SuperAdmin123!', gen_salt('bf')),
    updated_at = NOW()
WHERE email = 'super@admin.com';

-- Ensure the profile is properly linked and active
UPDATE profiles 
SET is_active = true, 
    role = 'super-admin',
    updated_at = NOW()
WHERE id = '7a369f68-5ccd-4af6-9279-7ce888f375e1';