-- Remove the existing staff admin user that is inactive
DELETE FROM profiles WHERE id = 'e13ead00-3e98-4d54-8d2b-e55df822aa32' AND role = 'staff' AND is_active = false;