-- FIX ROLE CONSTRAINT ISSUE
-- Check and fix the role constraint to allow 'worker' role

-- ============================================================================
-- CHECK CURRENT CONSTRAINT
-- ============================================================================

-- Check the current constraint definition
SELECT 
  'CURRENT CONSTRAINT' as info,
  conname as constraint_name,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'public.profiles'::regclass 
  AND conname LIKE '%role%';

-- ============================================================================
-- DROP AND RECREATE ROLE CONSTRAINT
-- ============================================================================

-- Drop the existing role constraint
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

-- Recreate the constraint with all allowed roles
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('admin', 'production', 'artisan', 'engineering_clerk', 'supervisor', 'worker'));

-- ============================================================================
-- VERIFY THE CONSTRAINT
-- ============================================================================

-- Check the new constraint
SELECT 
  'NEW CONSTRAINT' as info,
  conname as constraint_name,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'public.profiles'::regclass 
  AND conname = 'profiles_role_check';

-- ============================================================================
-- NOW CREATE THE TEST WORKERS
-- ============================================================================

-- Insert approved artisans and workers
INSERT INTO public.profiles (
  id,
  username,
  employee_id,
  email,
  full_name,
  phone,
  role,
  approval_status,
  approved_at,
  approved_by,
  created_at
) VALUES 
-- Artisan 1
(
  gen_random_uuid(),
  'john_artisan',
  'EMP001',
  'john.artisan@megapak.co.zw',
  'John Smith',
  '+263 77 123 4567',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Artisan 2
(
  gen_random_uuid(),
  'mary_artisan',
  'EMP002',
  'mary.artisan@megapak.co.zw',
  'Mary Johnson',
  '+263 77 234 5678',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Worker 1
(
  gen_random_uuid(),
  'peter_worker',
  'EMP003',
  'peter.worker@megapak.co.zw',
  'Peter Moyo',
  '+263 77 345 6789',
  'worker',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Worker 2
(
  gen_random_uuid(),
  'sarah_worker',
  'EMP004',
  'sarah.worker@megapak.co.zw',
  'Sarah Ndlovu',
  '+263 77 456 7890',
  'worker',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Artisan 3
(
  gen_random_uuid(),
  'david_artisan',
  'EMP005',
  'david.artisan@megapak.co.zw',
  'David Chikwanha',
  '+263 77 567 8901',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- VERIFY WORKERS WERE CREATED
-- ============================================================================

-- Check approved artisans and workers
SELECT 
  'APPROVED WORKERS' as info,
  username,
  full_name,
  employee_id,
  role,
  approval_status,
  phone
FROM public.profiles
WHERE role IN ('artisan', 'worker') 
  AND approval_status = 'approved'
ORDER BY role, full_name;

-- Count by role
SELECT 
  'WORKER COUNT' as info,
  role,
  COUNT(*) as count
FROM public.profiles
WHERE role IN ('artisan', 'worker') 
  AND approval_status = 'approved'
GROUP BY role;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'ROLE CONSTRAINT FIXED AND WORKERS CREATED' as status,
  'You can now assign jobs to these approved workers' as message,
  (SELECT COUNT(*) FROM public.profiles WHERE role IN ('artisan', 'worker') AND approval_status = 'approved') as total_workers;