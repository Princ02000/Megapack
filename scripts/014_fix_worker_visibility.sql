-- FIX WORKER VISIBILITY IN JOB CREATION
-- Ensure production users can see approved workers

-- ============================================================================
-- CHECK RLS POLICIES FOR PROFILES
-- ============================================================================

-- Show current policies
SELECT 
  'CURRENT POLICIES' as info,
  policyname,
  cmd,
  permissive,
  roles
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;

-- ============================================================================
-- ENSURE PRODUCTION USERS CAN SEE APPROVED WORKERS
-- ============================================================================

-- Create specific policy for production users to see approved workers
CREATE POLICY IF NOT EXISTS "production_can_see_approved_workers" ON public.profiles 
FOR SELECT USING (
  approval_status = 'approved' AND
  role IN ('artisan', 'worker') AND
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() 
    AND p.role IN ('admin', 'production', 'supervisor') 
    AND p.approval_status = 'approved'
  )
);

-- ============================================================================
-- TEST VISIBILITY
-- ============================================================================

-- Test query that should work for production users
SELECT 
  'VISIBILITY TEST' as test_name,
  COUNT(*) as approved_workers_visible
FROM public.profiles
WHERE role IN ('artisan', 'worker') 
  AND approval_status = 'approved';

-- Show all approved workers
SELECT 
  'APPROVED WORKERS LIST' as info,
  id,
  username,
  full_name,
  role,
  approval_status
FROM public.profiles
WHERE role IN ('artisan', 'worker') 
  AND approval_status = 'approved'
ORDER BY role, full_name;