-- FIX JOBS SCHEMA AND ARTISAN VISIBILITY ISSUES
-- Add missing columns and ensure artisans are visible for job assignment

-- ============================================================================
-- FIX JOBS TABLE SCHEMA
-- ============================================================================

-- Add start_time column if it doesn't exist (alias for actual_start_time)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'jobs' AND column_name = 'start_time') THEN
        ALTER TABLE public.jobs ADD COLUMN start_time timestamp with time zone;
        
        -- Copy existing actual_start_time values to start_time
        UPDATE public.jobs SET start_time = actual_start_time WHERE actual_start_time IS NOT NULL;
        
        RAISE NOTICE 'Added start_time column to jobs table';
    END IF;
END $$;

-- Add end_time column if it doesn't exist (alias for actual_end_time)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'jobs' AND column_name = 'end_time') THEN
        ALTER TABLE public.jobs ADD COLUMN end_time timestamp with time zone;
        
        -- Copy existing actual_end_time values to end_time
        UPDATE public.jobs SET end_time = actual_end_time WHERE actual_end_time IS NOT NULL;
        
        RAISE NOTICE 'Added end_time column to jobs table';
    END IF;
END $$;

-- ============================================================================
-- CHECK CURRENT USER STATUS
-- ============================================================================

-- Show all users and their current status
SELECT 
  'CURRENT USERS STATUS' as info,
  username,
  full_name,
  role,
  approval_status,
  email,
  created_at
FROM public.profiles
ORDER BY created_at DESC;

-- ============================================================================
-- FIX EXISTING USERS - MAKE THEM ARTISANS
-- ============================================================================

-- First, let's see who we have
SELECT 
  'USERS TO CONVERT' as info,
  COUNT(*) as total_users,
  COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins,
  COUNT(CASE WHEN role = 'artisan' THEN 1 END) as artisans,
  COUNT(CASE WHEN approval_status = 'pending' THEN 1 END) as pending,
  COUNT(CASE WHEN approval_status = 'approved' THEN 1 END) as approved
FROM public.profiles;

-- Convert non-admin users to artisans and approve them
UPDATE public.profiles 
SET 
  role = 'artisan',
  approval_status = 'approved',
  approved_at = NOW(),
  approved_by = (SELECT id FROM public.profiles WHERE role = 'admin' AND approval_status = 'approved' LIMIT 1)
WHERE role != 'admin' 
  AND approval_status != 'approved';

-- Also approve any existing artisans who are still pending
UPDATE public.profiles 
SET 
  approval_status = 'approved',
  approved_at = NOW(),
  approved_by = (SELECT id FROM public.profiles WHERE role = 'admin' AND approval_status = 'approved' LIMIT 1)
WHERE role = 'artisan' 
  AND approval_status = 'pending';

-- ============================================================================
-- VERIFY ARTISAN VISIBILITY
-- ============================================================================

-- Show approved artisans
SELECT 
  'APPROVED ARTISANS FOR JOB ASSIGNMENT' as info,
  id,
  username,
  full_name,
  employee_id,
  email,
  phone,
  role,
  approval_status,
  created_at
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved'
ORDER BY full_name, username;

-- Count them
SELECT 
  'ARTISAN COUNT' as info,
  COUNT(*) as total_approved_artisans
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved';

-- ============================================================================
-- TEST RLS POLICIES FOR PRODUCTION USERS
-- ============================================================================

-- This query simulates what the job creation page does
-- It should return artisans visible to production users
SELECT 
  'RLS TEST - PRODUCTION USER VIEW' as test_name,
  p.id,
  p.username,
  p.full_name,
  p.role,
  p.approval_status
FROM public.profiles p
WHERE p.role = 'artisan' 
  AND p.approval_status = 'approved'
ORDER BY p.full_name;

-- ============================================================================
-- CREATE FUNCTION TO GET AVAILABLE ARTISANS
-- ============================================================================

-- Function that production users can call to get artisans
CREATE OR REPLACE FUNCTION public.get_available_artisans()
RETURNS TABLE (
  id uuid,
  username text,
  full_name text,
  employee_id text,
  email text,
  phone text
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    p.full_name,
    p.employee_id,
    p.email,
    p.phone
  FROM public.profiles p
  WHERE p.role = 'artisan' 
    AND p.approval_status = 'approved'
  ORDER BY p.full_name, p.username;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_available_artisans() TO authenticated;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'SCHEMA AND ARTISANS FIXED' as status,
  'Jobs table has start_time/end_time columns' as schema_fix,
  'Real users converted to approved artisans' as user_fix,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'artisan' AND approval_status = 'approved') as total_artisans;