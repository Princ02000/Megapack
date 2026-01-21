-- MEGA PAK ZIMBABWE - FIX EXISTING CONSTRAINTS
-- Run this script if you already created tables and need to fix the NOT NULL constraints

-- Fix the created_by constraint in jobs table
ALTER TABLE public.jobs ALTER COLUMN created_by DROP NOT NULL;

-- Fix the performed_by constraint in inventory_transactions table  
ALTER TABLE public.inventory_transactions ALTER COLUMN performed_by DROP NOT NULL;

-- Verify the changes
SELECT 
  'Constraints fixed successfully!' as status,
  'created_by and performed_by fields are now nullable' as message;

-- Show the current table structure
SELECT 
  column_name,
  is_nullable,
  data_type
FROM information_schema.columns 
WHERE table_name IN ('jobs', 'inventory_transactions') 
  AND column_name IN ('created_by', 'performed_by')
  AND table_schema = 'public'
ORDER BY table_name, column_name;