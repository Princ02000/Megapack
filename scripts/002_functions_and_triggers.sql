-- MEGA PAK ZIMBABWE JOB CARD SYSTEM - FUNCTIONS AND TRIGGERS
-- All database functions, triggers, and stored procedures

-- ============================================================================
-- UTILITY FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to generate unique job codes
CREATE OR REPLACE FUNCTION generate_job_code()
RETURNS text AS $$
DECLARE
  code_prefix text := 'JOB';
  timestamp_part text;
  random_part text;
  full_code text;
  code_exists boolean;
BEGIN
  LOOP
    -- Get timestamp part (last 6 digits of unix timestamp)
    timestamp_part := right(extract(epoch from now())::text, 6);
    
    -- Generate random 3-character string
    random_part := upper(substring(md5(random()::text) from 1 for 3));
    
    -- Combine parts
    full_code := code_prefix || '-' || timestamp_part || '-' || random_part;
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM public.jobs WHERE job_code = full_code) INTO code_exists;
    
    -- If unique, return the code
    IF NOT code_exists THEN
      RETURN full_code;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate unique machine codes
CREATE OR REPLACE FUNCTION generate_machine_code(machine_name text, category text)
RETURNS text AS $$
DECLARE
  name_part text;
  category_part text;
  counter integer := 1;
  full_code text;
  code_exists boolean;
BEGIN
  -- Extract first 3 letters from name and category
  name_part := upper(left(regexp_replace(machine_name, '[^a-zA-Z]', '', 'g'), 3));
  category_part := upper(left(regexp_replace(category, '[^a-zA-Z]', '', 'g'), 3));
  
  -- Ensure minimum length
  IF length(name_part) < 3 THEN
    name_part := name_part || 'MAC';
  END IF;
  IF length(category_part) < 3 THEN
    category_part := category_part || 'CAT';
  END IF;
  
  LOOP
    full_code := name_part || category_part || lpad(counter::text, 3, '0');
    
    SELECT EXISTS(SELECT 1 FROM public.machines WHERE machine_code = full_code) INTO code_exists;
    
    IF NOT code_exists THEN
      RETURN full_code;
    END IF;
    
    counter := counter + 1;
    
    -- Prevent infinite loop
    IF counter > 999 THEN
      full_code := name_part || category_part || extract(epoch from now())::text;
      EXIT;
    END IF;
  END LOOP;
  
  RETURN full_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- USERNAME MANAGEMENT FUNCTIONS
-- ============================================================================

-- Function to generate usernames from employee_id
CREATE OR REPLACE FUNCTION public.generate_username_from_employee_id(emp_id text)
RETURNS text 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  base_username text;
  final_username text;
  counter integer := 0;
  username_exists boolean;
BEGIN
  -- Create base username from employee_id (lowercase, remove special chars)
  base_username := lower(regexp_replace(emp_id, '[^a-zA-Z0-9]', '', 'g'));
  
  -- Ensure minimum length
  IF length(base_username) < 3 THEN
    base_username := base_username || 'user';
  END IF;
  
  final_username := base_username;
  
  -- Check for uniqueness and add counter if needed
  LOOP
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE username = final_username) INTO username_exists;
    
    IF NOT username_exists THEN
      RETURN final_username;
    END IF;
    
    counter := counter + 1;
    final_username := base_username || counter::text;
    
    -- Prevent infinite loop
    IF counter > 1000 THEN
      final_username := base_username || extract(epoch from now())::text;
      EXIT;
    END IF;
  END LOOP;
  
  RETURN final_username;
END;
$$;

-- Function to check username availability
CREATE OR REPLACE FUNCTION public.is_username_available(check_username text)
RETURNS boolean 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
BEGIN
  -- Validate username format
  IF NOT (check_username ~ '^[a-zA-Z0-9_]{3,20}$') THEN
    RETURN false;
  END IF;
  
  RETURN NOT EXISTS(SELECT 1 FROM public.profiles WHERE username = check_username);
END;
$$;

-- Function to update username with validation
CREATE OR REPLACE FUNCTION public.update_username(user_id uuid, new_username text)
RETURNS boolean 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  current_user_id uuid;
  is_admin boolean;
BEGIN
  current_user_id := auth.uid();
  
  -- Check if user is updating their own username or is an admin
  SELECT (role = 'admin') INTO is_admin FROM public.profiles WHERE id = current_user_id;
  
  IF current_user_id != user_id AND NOT COALESCE(is_admin, false) THEN
    RAISE EXCEPTION 'You can only update your own username unless you are an admin';
  END IF;
  
  -- Check if username is available
  IF NOT public.is_username_available(new_username) THEN
    RAISE EXCEPTION 'Username is already taken or invalid format';
  END IF;
  
  -- Update the username
  UPDATE public.profiles SET username = new_username WHERE id = user_id;
  
  RETURN true;
END;
$$;

-- Function to validate profile updates (prevent users from changing sensitive fields)
CREATE OR REPLACE FUNCTION public.validate_profile_update()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $
DECLARE
  current_user_role text;
  is_admin_or_supervisor boolean := false;
BEGIN
  -- Get current user's role
  SELECT role INTO current_user_role 
  FROM public.profiles 
  WHERE id = auth.uid() AND approval_status = 'approved';
  
  -- Check if current user is admin or supervisor
  is_admin_or_supervisor := current_user_role IN ('admin', 'supervisor');
  
  -- If user is updating their own profile
  IF OLD.id = auth.uid() THEN
    -- Prevent non-admin users from changing sensitive fields
    IF NOT is_admin_or_supervisor THEN
      -- Prevent changing role
      IF OLD.role != NEW.role THEN
        RAISE EXCEPTION 'You cannot change your own role. Contact an administrator.';
      END IF;
      
      -- Prevent changing approval status
      IF OLD.approval_status != NEW.approval_status THEN
        RAISE EXCEPTION 'You cannot change your own approval status. Contact an administrator.';
      END IF;
      
      -- Prevent changing approved_by and approved_at
      IF OLD.approved_by IS DISTINCT FROM NEW.approved_by OR 
         OLD.approved_at IS DISTINCT FROM NEW.approved_at THEN
        RAISE EXCEPTION 'You cannot modify approval information.';
      END IF;
    END IF;
  END IF;
  
  -- If changing role or approval status, ensure user has permission
  IF (OLD.role IS DISTINCT FROM NEW.role OR 
      OLD.approval_status IS DISTINCT FROM NEW.approval_status) AND 
     NOT is_admin_or_supervisor THEN
    RAISE EXCEPTION 'Only administrators and supervisors can change user roles and approval status.';
  END IF;
  
  RETURN NEW;
END;
$;

-- ============================================================================
-- USER APPROVAL FUNCTIONS
-- ============================================================================

-- Function for admins to approve/reject users
CREATE OR REPLACE FUNCTION public.approve_user(
  user_id uuid,
  admin_id uuid,
  action text,
  reason text DEFAULT NULL
)
RETURNS boolean 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  admin_role text;
  user_exists boolean;
  user_username text;
BEGIN
  -- Check if the admin has permission
  SELECT role INTO admin_role FROM public.profiles WHERE id = admin_id;
  
  IF admin_role NOT IN ('admin', 'supervisor') THEN
    RAISE EXCEPTION 'Only administrators and supervisors can approve or reject users';
  END IF;
  
  -- Check if user exists
  SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id = user_id), username 
  INTO user_exists, user_username 
  FROM public.profiles WHERE id = user_id;
  
  IF NOT user_exists THEN
    RAISE EXCEPTION 'User not found';
  END IF;
  
  -- Update the user's approval status
  IF action = 'approve' THEN
    UPDATE public.profiles 
    SET 
      approval_status = 'approved',
      approved_by = admin_id,
      approved_at = NOW(),
      rejection_reason = NULL
    WHERE id = user_id;
    
    -- Create notification for user
    INSERT INTO public.user_approval_notifications (
      user_id, admin_id, notification_type, title, message
    ) VALUES (
      user_id, admin_id, 'status_change', 
      'Account Approved', 
      'Your account has been approved and you can now access the system.'
    );
    
  ELSIF action = 'reject' THEN
    UPDATE public.profiles 
    SET 
      approval_status = 'rejected',
      approved_by = admin_id,
      approved_at = NOW(),
      rejection_reason = reason
    WHERE id = user_id;
    
    -- Create notification for user
    INSERT INTO public.user_approval_notifications (
      user_id, admin_id, notification_type, title, message
    ) VALUES (
      user_id, admin_id, 'status_change', 
      'Account Rejected', 
      'Your account has been rejected. Reason: ' || COALESCE(reason, 'No reason provided')
    );
    
  ELSE
    RAISE EXCEPTION 'Invalid action. Use "approve" or "reject"';
  END IF;
  
  RETURN true;
END;
$$;

-- ============================================================================
-- JOB MANAGEMENT FUNCTIONS
-- ============================================================================

-- Function to assign job to artisan
CREATE OR REPLACE FUNCTION public.assign_job(
  job_id uuid,
  artisan_id uuid,
  assigned_by_id uuid
)
RETURNS boolean 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  assigner_role text;
  artisan_role text;
  job_exists boolean;
BEGIN
  -- Check if assigner has permission
  SELECT role INTO assigner_role FROM public.profiles WHERE id = assigned_by_id;
  
  IF assigner_role NOT IN ('admin', 'production', 'supervisor') THEN
    RAISE EXCEPTION 'Only admin, production, or supervisor can assign jobs';
  END IF;
  
  -- Check if artisan exists and has correct role
  SELECT role INTO artisan_role FROM public.profiles WHERE id = artisan_id;
  
  IF artisan_role != 'artisan' THEN
    RAISE EXCEPTION 'Jobs can only be assigned to artisans';
  END IF;
  
  -- Check if job exists
  SELECT EXISTS(SELECT 1 FROM public.jobs WHERE id = job_id) INTO job_exists;
  
  IF NOT job_exists THEN
    RAISE EXCEPTION 'Job not found';
  END IF;
  
  -- Update job assignment
  UPDATE public.jobs 
  SET 
    assigned_to = artisan_id,
    status = 'assigned',
    updated_at = NOW()
  WHERE id = job_id;
  
  RETURN true;
END;
$$;

-- Function to calculate job duration
CREATE OR REPLACE FUNCTION calculate_job_duration(start_time timestamp with time zone, end_time timestamp with time zone)
RETURNS decimal(5,2) AS $$
BEGIN
  IF start_time IS NULL OR end_time IS NULL THEN
    RETURN NULL;
  END IF;
  
  RETURN EXTRACT(EPOCH FROM (end_time - start_time)) / 3600.0;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- INVENTORY MANAGEMENT FUNCTIONS
-- ============================================================================

-- Function to update inventory quantity
CREATE OR REPLACE FUNCTION public.update_inventory_quantity(
  inventory_id uuid,
  quantity_change integer,
  transaction_type text,
  job_id uuid DEFAULT NULL,
  performed_by_id uuid DEFAULT NULL,
  notes text DEFAULT NULL
)
RETURNS boolean 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  current_quantity integer;
  new_quantity integer;
  item_cost decimal(10,2);
BEGIN
  -- Get current quantity and cost
  SELECT quantity, cost_per_unit 
  INTO current_quantity, item_cost 
  FROM public.inventory 
  WHERE id = inventory_id;
  
  IF current_quantity IS NULL THEN
    RAISE EXCEPTION 'Inventory item not found';
  END IF;
  
  -- Calculate new quantity
  IF transaction_type IN ('out', 'adjustment') AND quantity_change > 0 THEN
    new_quantity := current_quantity - quantity_change;
  ELSE
    new_quantity := current_quantity + quantity_change;
  END IF;
  
  -- Check for negative quantity
  IF new_quantity < 0 THEN
    RAISE EXCEPTION 'Insufficient inventory. Current quantity: %, Requested: %', current_quantity, quantity_change;
  END IF;
  
  -- Update inventory quantity
  UPDATE public.inventory 
  SET 
    quantity = new_quantity,
    last_restocked_at = CASE WHEN transaction_type = 'in' THEN NOW() ELSE last_restocked_at END,
    updated_at = NOW()
  WHERE id = inventory_id;
  
  -- Record transaction
  INSERT INTO public.inventory_transactions (
    inventory_id, job_id, transaction_type, quantity, 
    unit_cost, total_cost, notes, performed_by
  ) VALUES (
    inventory_id, job_id, transaction_type, ABS(quantity_change),
    item_cost, item_cost * ABS(quantity_change), notes, COALESCE(performed_by_id, auth.uid())
  );
  
  RETURN true;
END;
$$;

-- ============================================================================
-- NOTIFICATION FUNCTIONS
-- ============================================================================

-- Function to notify admins of new user registration
CREATE OR REPLACE FUNCTION public.notify_admins_new_user()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  admin_record RECORD;
BEGIN
  -- Only create notifications for new registrations with pending status
  IF NEW.approval_status = 'pending' AND OLD IS NULL THEN
    -- Create notification for all approved admins and supervisors
    FOR admin_record IN 
      SELECT id FROM public.profiles 
      WHERE role IN ('admin', 'supervisor') 
      AND approval_status = 'approved'
    LOOP
      INSERT INTO public.user_approval_notifications (
        user_id, admin_id, notification_type, title, message, action_required
      ) VALUES (
        NEW.id, admin_record.id, 'new_registration',
        'New User Registration',
        'New user "' || NEW.full_name || '" (@' || NEW.username || ') has registered and needs approval',
        true
      );
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Function to create system notification
CREATE OR REPLACE FUNCTION public.create_system_notification(
  title text,
  message text,
  notification_type text DEFAULT 'info',
  category text DEFAULT 'general',
  priority text DEFAULT 'medium',
  target_roles text[] DEFAULT ARRAY['admin'],
  expires_hours integer DEFAULT 168 -- 1 week
)
RETURNS uuid 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  notification_id uuid;
BEGIN
  INSERT INTO public.system_notifications (
    title, message, type, category, priority, target_roles, 
    expires_at, created_by
  ) VALUES (
    title, message, notification_type, category, priority, target_roles,
    NOW() + (expires_hours || ' hours')::interval, auth.uid()
  ) RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$;

-- ============================================================================
-- USER CREATION FUNCTION
-- ============================================================================

-- Function to handle new user creation from auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  user_username text;
  user_employee_id text;
  user_phone text;
  user_full_name text;
BEGIN
  -- Extract data from metadata
  user_username := new.raw_user_meta_data->>'username';
  user_employee_id := new.raw_user_meta_data->>'employee_id';
  user_phone := new.raw_user_meta_data->>'phone_number';
  user_full_name := new.raw_user_meta_data->>'full_name';
  
  -- Generate username from employee_id if username not provided
  IF user_username IS NULL OR user_username = '' THEN
    IF user_employee_id IS NOT NULL AND user_employee_id != '' THEN
      user_username := public.generate_username_from_employee_id(user_employee_id);
    ELSE
      -- Fallback: generate from email
      user_username := split_part(new.email, '@', 1);
    END IF;
  END IF;
  
  -- Ensure full name is provided
  IF user_full_name IS NULL OR user_full_name = '' THEN
    user_full_name := split_part(new.email, '@', 1);
  END IF;
  
  INSERT INTO public.profiles (
    id, email, username, employee_id, full_name, phone, role, approval_status
  ) VALUES (
    new.id, new.email, user_username, user_employee_id, user_full_name, user_phone,
    COALESCE(new.raw_user_meta_data->>'role', 'artisan'), 'pending'
  );
  
  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the auth process
    RAISE LOG 'Error creating profile for user %: %', new.id, SQLERRM;
    RETURN new;
END;
$$;

-- ============================================================================
-- AUDIT LOGGING FUNCTION
-- ============================================================================

-- Function to log changes for audit trail
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS trigger AS $$
DECLARE
  old_data jsonb;
  new_data jsonb;
  changed_fields text[];
BEGIN
  -- Convert OLD and NEW to jsonb
  IF TG_OP = 'DELETE' THEN
    old_data := to_jsonb(OLD);
    new_data := NULL;
  ELSIF TG_OP = 'INSERT' THEN
    old_data := NULL;
    new_data := to_jsonb(NEW);
  ELSE -- UPDATE
    old_data := to_jsonb(OLD);
    new_data := to_jsonb(NEW);
    
    -- Find changed fields
    SELECT array_agg(key) INTO changed_fields
    FROM jsonb_each(new_data) 
    WHERE new_data->key IS DISTINCT FROM old_data->key;
  END IF;
  
  -- Insert audit record
  INSERT INTO public.audit_log (
    table_name, record_id, action, old_values, new_values, 
    changed_fields, user_id, created_at
  ) VALUES (
    TG_TABLE_NAME,
    COALESCE((new_data->>'id')::uuid, (old_data->>'id')::uuid),
    TG_OP,
    old_data,
    new_data,
    changed_fields,
    auth.uid(),
    NOW()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- CREATE TRIGGERS
-- ============================================================================

-- Updated timestamp triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Profile validation trigger (prevent unauthorized field changes)
CREATE TRIGGER validate_profiles_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.validate_profile_update();

CREATE TRIGGER update_machines_updated_at
  BEFORE UPDATE ON public.machines
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at
  BEFORE UPDATE ON public.inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_schedules_updated_at
  BEFORE UPDATE ON public.maintenance_schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Job code generation trigger
CREATE OR REPLACE FUNCTION set_job_code()
RETURNS trigger AS $$
BEGIN
  IF NEW.job_code IS NULL OR NEW.job_code = '' THEN
    NEW.job_code := generate_job_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_job_code_trigger
  BEFORE INSERT ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION set_job_code();

-- Machine code generation trigger
CREATE OR REPLACE FUNCTION set_machine_code()
RETURNS trigger AS $$
BEGIN
  IF NEW.machine_code IS NULL OR NEW.machine_code = '' THEN
    NEW.machine_code := generate_machine_code(NEW.name, NEW.category);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_machine_code_trigger
  BEFORE INSERT ON public.machines
  FOR EACH ROW EXECUTE FUNCTION set_machine_code();

-- User creation trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Admin notification trigger
CREATE TRIGGER notify_admins_on_new_user
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.notify_admins_new_user();

-- Job duration calculation trigger
CREATE OR REPLACE FUNCTION calculate_job_duration_trigger()
RETURNS trigger AS $$
BEGIN
  IF NEW.actual_start_time IS NOT NULL AND NEW.actual_end_time IS NOT NULL THEN
    NEW.actual_duration_hours := calculate_job_duration(NEW.actual_start_time, NEW.actual_end_time);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_job_duration_trigger
  BEFORE INSERT OR UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION calculate_job_duration_trigger();

-- Audit triggers (optional - enable for tables you want to audit)
-- CREATE TRIGGER audit_profiles_trigger
--   AFTER INSERT OR UPDATE OR DELETE ON public.profiles
--   FOR EACH ROW EXECUTE FUNCTION audit_trigger();

-- CREATE TRIGGER audit_jobs_trigger
--   AFTER INSERT OR UPDATE OR DELETE ON public.jobs
--   FOR EACH ROW EXECUTE FUNCTION audit_trigger();

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 'Functions and triggers created successfully!' as status,
       'All database logic and automation is in place' as message;