-- CREATE TEST WORKERS AND ARTISANS FOR JOB ASSIGNMENT
-- This will create approved workers that can be assigned jobs

-- ============================================================================
-- CHECK CURRENT USERS
-- ============================================================================

-- See what users currently exist
SELECT 
  'CURRENT USERS' as info,
  username,
  full_name,
  role,
  approval_status,
  created_at
FROM public.profiles
ORDER BY created_at DESC;

-- Count users by role and status
SELECT 
  'USER SUMMARY' as info,
  role,
  approval_status,
  COUNT(*) as count
FROM public.profiles
GROUP BY role, approval_status
ORDER BY role, approval_status;

-- ============================================================================
-- CREATE TEST WORKERS AND ARTISANS
-- ============================================================================

-- Insert approved artisans and workers directly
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
);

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
-- CREATE CORRESPONDING AUTH USERS (OPTIONAL)
-- ============================================================================

-- Note: These profiles don't have corresponding auth.users entries
-- They are just for job assignment purposes
-- If you want them to be able to login, you'd need to create auth users too

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'TEST WORKERS CREATED' as status,
  'You can now assign jobs to these approved workers' as message,
  (SELECT COUNT(*) FROM public.profiles WHERE role IN ('artisan', 'worker') AND approval_status = 'approved') as total_workers;