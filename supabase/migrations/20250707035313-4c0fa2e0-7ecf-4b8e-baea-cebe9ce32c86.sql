-- Fix the existing admin user to make them active
UPDATE profiles 
SET is_active = true 
WHERE id = 'e13ead00-3e98-4d54-8d2b-e55df822aa32' AND role = 'admin';