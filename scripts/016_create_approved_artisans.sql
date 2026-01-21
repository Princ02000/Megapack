-- CREATE APPROVED ARTISANS FOR JOB ASSIGNMENT
-- Focus on artisans only, not workers

-- ============================================================================
-- CHECK CURRENT ARTISANS
-- ============================================================================

-- See what artisans currently exist
SELECT 
  'CURRENT ARTISANS' as info,
  username,
  full_name,
  employee_id,
  role,
  approval_status,
  created_at
FROM public.profiles
WHERE role = 'artisan'
ORDER BY created_at DESC;

-- Count artisans by status
SELECT 
  'ARTISAN SUMMARY' as info,
  approval_status,
  COUNT(*) as count
FROM public.profiles
WHERE role = 'artisan'
GROUP BY approval_status;

-- ============================================================================
-- CREATE APPROVED ARTISANS
-- ============================================================================

-- Insert approved artisans directly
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
-- Artisan 1 - Mechanical Specialist
(
  gen_random_uuid(),
  'john_artisan',
  'ART001',
  'john.artisan@megapak.co.zw',
  'John Smith',
  '+263 77 123 4567',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Artisan 2 - Electrical Specialist
(
  gen_random_uuid(),
  'mary_artisan',
  'ART002',
  'mary.artisan@megapak.co.zw',
  'Mary Johnson',
  '+263 77 234 5678',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Artisan 3 - Maintenance Specialist
(
  gen_random_uuid(),
  'peter_artisan',
  'ART003',
  'peter.artisan@megapak.co.zw',
  'Peter Moyo',
  '+263 77 345 6789',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Artisan 4 - Welding Specialist
(
  gen_random_uuid(),
  'david_artisan',
  'ART004',
  'david.artisan@megapak.co.zw',
  'David Chikwanha',
  '+263 77 456 7890',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
),
-- Artisan 5 - General Maintenance
(
  gen_random_uuid(),
  'sarah_artisan',
  'ART005',
  'sarah.artisan@megapak.co.zw',
  'Sarah Ndlovu',
  '+263 77 567 8901',
  'artisan',
  'approved',
  NOW(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  NOW()
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- VERIFY ARTISANS WERE CREATED
-- ============================================================================

-- Check approved artisans
SELECT 
  'APPROVED ARTISANS' as info,
  username,
  full_name,
  employee_id,
  phone,
  approval_status,
  created_at
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved'
ORDER BY full_name;

-- Count approved artisans
SELECT 
  'ARTISAN COUNT' as info,
  COUNT(*) as approved_artisans
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved';

-- ============================================================================
-- TEST QUERY FOR JOB CREATION PAGE
-- ============================================================================

-- This is the exact query the job creation page uses
SELECT 
  'JOB CREATION QUERY TEST' as test_name,
  id,
  username,
  full_name,
  email,
  role,
  approval_status
FROM public.profiles
WHERE role = 'artisan'
  AND approval_status = 'approved'
ORDER BY full_name;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'APPROVED ARTISANS CREATED' as status,
  'You can now assign jobs to these skilled artisans' as message,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'artisan' AND approval_status = 'approved') as total_artisans;