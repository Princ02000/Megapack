-- CREATE ARTISANS FOR JOB ASSIGNMENT (WITHOUT AUTH USERS)
-- Temporarily disable foreign key constraint to create profiles for job assignment

-- ============================================================================
-- CHECK CURRENT CONSTRAINT
-- ============================================================================

-- Check the foreign key constraint
SELECT 
  'CURRENT CONSTRAINT' as info,
  conname as constraint_name,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'public.profiles'::regclass 
  AND conname LIKE '%fkey%';

-- ============================================================================
-- TEMPORARILY DISABLE FOREIGN KEY CONSTRAINT
-- ============================================================================

-- Drop the foreign key constraint temporarily
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- ============================================================================
-- CREATE APPROVED ARTISANS
-- ============================================================================

-- Insert approved artisans directly (without auth users)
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
  '11111111-1111-1111-1111-111111111111'::uuid,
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
  '22222222-2222-2222-2222-222222222222'::uuid,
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
  '33333333-3333-3333-3333-333333333333'::uuid,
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
  '44444444-4444-4444-4444-444444444444'::uuid,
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
  '55555555-5555-5555-5555-555555555555'::uuid,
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
-- RECREATE FOREIGN KEY CONSTRAINT (OPTIONAL)
-- ============================================================================

-- Note: We're leaving the constraint off for now since these are just for job assignment
-- If you want to recreate it later, uncomment this:
-- ALTER TABLE public.profiles 
-- ADD CONSTRAINT profiles_id_fkey 
-- FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- ============================================================================
-- VERIFY ARTISANS WERE CREATED
-- ============================================================================

-- Check approved artisans
SELECT 
  'APPROVED ARTISANS' as info,
  id,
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
  'ARTISANS CREATED FOR JOB ASSIGNMENT' as status,
  'These artisans can receive job assignments but cannot login' as note,
  'Use the frontend signup process to create artisans who can login' as login_note,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'artisan' AND approval_status = 'approved') as total_artisans;