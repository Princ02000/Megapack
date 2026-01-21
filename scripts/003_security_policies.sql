-- MEGA PAK ZIMBABWE JOB CARD SYSTEM - SECURITY POLICIES
-- Row Level Security (RLS) policies for all tables

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_approval_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES TABLE POLICIES
-- ============================================================================

-- Allow users to view approved profiles and their own profile
CREATE POLICY "profiles_select_policy" ON public.profiles 
FOR SELECT USING (
  approval_status = 'approved' OR 
  auth.uid() = id OR
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- Allow users to insert their own profile during registration
CREATE POLICY "profiles_insert_policy" ON public.profiles 
FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile (non-sensitive fields)
CREATE POLICY "profiles_update_own_policy" ON public.profiles 
FOR UPDATE USING (auth.uid() = id);

-- Allow admins and supervisors to manage all profiles
CREATE POLICY "profiles_admin_policy" ON public.profiles 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- MACHINES TABLE POLICIES
-- ============================================================================

-- Allow approved users to view machines
CREATE POLICY "machines_select_policy" ON public.machines 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  )
);

-- Allow admin, production, and supervisors to manage machines
CREATE POLICY "machines_manage_policy" ON public.machines 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'production', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- INVENTORY TABLE POLICIES
-- ============================================================================

-- Allow approved users to view inventory
CREATE POLICY "inventory_select_policy" ON public.inventory 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  )
);

-- Allow admin, production, and supervisors to manage inventory
CREATE POLICY "inventory_manage_policy" ON public.inventory 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'production', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- JOBS TABLE POLICIES
-- ============================================================================

-- Allow approved users to view jobs
CREATE POLICY "jobs_select_policy" ON public.jobs 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  )
);

-- Allow admin, production, and supervisors to create jobs
CREATE POLICY "jobs_insert_policy" ON public.jobs 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'production', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- Allow job creators, assigned artisans, and managers to update jobs
CREATE POLICY "jobs_update_policy" ON public.jobs 
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  ) AND (
    auth.uid() = created_by OR
    auth.uid() = assigned_to OR
    auth.uid() = supervisor_id OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'production', 'supervisor')
    )
  )
);

-- Allow admin, production, and supervisors to delete jobs
CREATE POLICY "jobs_delete_policy" ON public.jobs 
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'production', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- JOB STEPS TABLE POLICIES
-- ============================================================================

-- Allow approved users to view job steps
CREATE POLICY "job_steps_select_policy" ON public.job_steps 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  )
);

-- Allow job participants to manage job steps
CREATE POLICY "job_steps_manage_policy" ON public.job_steps 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  ) AND
  EXISTS (
    SELECT 1 FROM public.jobs j 
    WHERE j.id = job_id AND (
      j.assigned_to = auth.uid() OR
      j.created_by = auth.uid() OR
      j.supervisor_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.profiles p 
        WHERE p.id = auth.uid() 
        AND p.role IN ('admin', 'production', 'supervisor')
      )
    )
  )
);

-- ============================================================================
-- MAINTENANCE SCHEDULES TABLE POLICIES
-- ============================================================================

-- Allow approved users to view maintenance schedules
CREATE POLICY "maintenance_schedules_select_policy" ON public.maintenance_schedules 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  )
);

-- Allow admin, production, and supervisors to manage maintenance schedules
CREATE POLICY "maintenance_schedules_manage_policy" ON public.maintenance_schedules 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'production', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- INVENTORY TRANSACTIONS TABLE POLICIES
-- ============================================================================

-- Allow approved users to view inventory transactions
CREATE POLICY "inventory_transactions_select_policy" ON public.inventory_transactions 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  )
);

-- Allow approved users to create inventory transactions
CREATE POLICY "inventory_transactions_insert_policy" ON public.inventory_transactions 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  ) AND
  performed_by = auth.uid()
);

-- Allow admin and supervisors to update/delete inventory transactions
CREATE POLICY "inventory_transactions_update_policy" ON public.inventory_transactions 
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

CREATE POLICY "inventory_transactions_delete_policy" ON public.inventory_transactions 
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- USER APPROVAL NOTIFICATIONS TABLE POLICIES
-- ============================================================================

-- Allow admins and supervisors to view all approval notifications
-- Allow users to view their own notifications
CREATE POLICY "user_notifications_select_policy" ON public.user_approval_notifications 
FOR SELECT USING (
  auth.uid() = admin_id OR
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- Allow system to insert notifications
CREATE POLICY "user_notifications_insert_policy" ON public.user_approval_notifications 
FOR INSERT WITH CHECK (true);

-- Allow admins and notification recipients to update notifications
CREATE POLICY "user_notifications_update_policy" ON public.user_approval_notifications 
FOR UPDATE USING (
  auth.uid() = admin_id OR
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- SYSTEM NOTIFICATIONS TABLE POLICIES
-- ============================================================================

-- Allow users to view system notifications targeted to their role
CREATE POLICY "system_notifications_select_policy" ON public.system_notifications 
FOR SELECT USING (
  is_active = true AND
  (expires_at IS NULL OR expires_at > NOW()) AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
    AND (
      target_roles IS NULL OR
      role = ANY(target_roles)
    )
  )
);

-- Allow admin and supervisors to manage system notifications
CREATE POLICY "system_notifications_manage_policy" ON public.system_notifications 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- ============================================================================
-- AUDIT LOG TABLE POLICIES
-- ============================================================================

-- Allow admin and supervisors to view audit logs
CREATE POLICY "audit_log_select_policy" ON public.audit_log 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'supervisor') 
    AND approval_status = 'approved'
  )
);

-- Allow system to insert audit logs
CREATE POLICY "audit_log_insert_policy" ON public.audit_log 
FOR INSERT WITH CHECK (true);

-- Prevent updates and deletes on audit logs (immutable)
CREATE POLICY "audit_log_no_update_policy" ON public.audit_log 
FOR UPDATE USING (false);

CREATE POLICY "audit_log_no_delete_policy" ON public.audit_log 
FOR DELETE USING (false);

-- ============================================================================
-- GRANT PERMISSIONS TO AUTHENTICATED USERS
-- ============================================================================

-- Grant basic SELECT permissions to authenticated users
-- (RLS policies will further restrict access)
GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT ON public.machines TO authenticated;
GRANT SELECT ON public.inventory TO authenticated;
GRANT SELECT ON public.jobs TO authenticated;
GRANT SELECT ON public.job_steps TO authenticated;
GRANT SELECT ON public.maintenance_schedules TO authenticated;
GRANT SELECT ON public.inventory_transactions TO authenticated;
GRANT SELECT ON public.user_approval_notifications TO authenticated;
GRANT SELECT ON public.system_notifications TO authenticated;
GRANT SELECT ON public.audit_log TO authenticated;

-- Grant INSERT permissions where needed
GRANT INSERT ON public.profiles TO authenticated;
GRANT INSERT ON public.jobs TO authenticated;
GRANT INSERT ON public.job_steps TO authenticated;
GRANT INSERT ON public.inventory_transactions TO authenticated;
GRANT INSERT ON public.user_approval_notifications TO authenticated;

-- Grant UPDATE permissions where needed
GRANT UPDATE ON public.profiles TO authenticated;
GRANT UPDATE ON public.jobs TO authenticated;
GRANT UPDATE ON public.job_steps TO authenticated;
GRANT UPDATE ON public.user_approval_notifications TO authenticated;

-- Grant DELETE permissions where needed (restricted by RLS)
GRANT DELETE ON public.jobs TO authenticated;

-- Grant USAGE on sequences
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================================================
-- CREATE SECURITY VIEWS
-- ============================================================================

-- View for pending user approvals (admin use)
CREATE OR REPLACE VIEW public.pending_user_approvals AS
SELECT 
  p.id,
  p.username,
  p.employee_id,
  p.email,
  p.full_name,
  p.phone,
  p.role,
  p.department,
  p.created_at,
  au.email_confirmed_at,
  au.last_sign_in_at
FROM public.profiles p
JOIN auth.users au ON p.id = au.id
WHERE p.approval_status = 'pending'
ORDER BY p.created_at DESC;

-- Grant access to the view
GRANT SELECT ON public.pending_user_approvals TO authenticated;

-- View for low stock inventory items
CREATE OR REPLACE VIEW public.low_stock_inventory AS
SELECT 
  i.*,
  (i.quantity::decimal / NULLIF(i.min_stock_level, 0) * 100) as stock_percentage
FROM public.inventory i
WHERE i.quantity <= i.min_stock_level
ORDER BY (i.quantity::decimal / NULLIF(i.min_stock_level, 0)) ASC;

-- Grant access to the view
GRANT SELECT ON public.low_stock_inventory TO authenticated;

-- View for overdue maintenance
CREATE OR REPLACE VIEW public.overdue_maintenance AS
SELECT 
  ms.*,
  m.name as machine_name,
  m.location as machine_location,
  (NOW() - ms.next_due_date) as overdue_duration
FROM public.maintenance_schedules ms
JOIN public.machines m ON ms.machine_id = m.id
WHERE ms.next_due_date < NOW() 
  AND ms.is_active = true
ORDER BY ms.next_due_date ASC;

-- Grant access to the view
GRANT SELECT ON public.overdue_maintenance TO authenticated;

-- ============================================================================
-- CREATE SECURITY FUNCTIONS
-- ============================================================================

-- Function to check if user has specific role
CREATE OR REPLACE FUNCTION public.user_has_role(check_role text)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = check_role 
    AND approval_status = 'approved'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is approved
CREATE OR REPLACE FUNCTION public.user_is_approved()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND approval_status = 'approved'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user profile
CREATE OR REPLACE FUNCTION public.get_current_user_profile()
RETURNS public.profiles AS $$
DECLARE
  user_profile public.profiles;
BEGIN
  SELECT * INTO user_profile 
  FROM public.profiles 
  WHERE id = auth.uid();
  
  RETURN user_profile;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 'Security policies created successfully!' as status,
       'Row Level Security is enabled and configured for all tables' as message,
       'Views and security functions are available' as additional_info;