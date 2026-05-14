-- Fix the role check constraint to allow 'user' role
ALTER TABLE profiles DROP CONSTRAINT profiles_role_check;

-- Add the updated constraint that includes 'user' role
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check 
CHECK (role = ANY (ARRAY['super-admin'::text, 'admin'::text, 'user'::text]));