-- FIX RLS POLICIES FOR ADMIN USER APPROVALS
-- The current policies have circular dependency issues

-- ============================================================================
-- DROP EXISTING PROBLEMATIC POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin_policy" ON public.profiles;

-- ============================================================================
-- CREATE FIXED POLICIES
-- ============================================================================

-- Allow users to view approved profiles, their own profile, OR if they are admin/supervisor
CREATE POLICY "profiles_select_policy" ON public.profiles 
FOR SELECT USING (
  approval_status = 'approved' OR 
  auth.uid() = id OR
  -- Allow admin/supervisor to see all profiles (including pending)
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() 
    AND p.role IN ('admin', 'supervisor') 
    AND p.approval_status = 'approved'
  )
);

-- Separate policy for admin management operations
CREATE POLICY "profiles_admin_management" ON public.profiles 
FOR ALL USING (
  -- Admin/supervisor can manage all profiles
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() 
    AND p.role IN ('admin', 'supervisor') 
    AND p.approval_status = 'approved'
  )
);

-- ============================================================================
-- VERIFY THE FIX
-- ============================================================================

-- Test query that should work for admin users
SELECT 
  'ADMIN TEST - PENDING USERS' as test_name,
  COUNT(*) as pending_count
FROM public.profiles 
WHERE approval_status = 'pending';

-- Show current policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;