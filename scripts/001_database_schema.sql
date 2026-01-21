-- MEGA PAK ZIMBABWE JOB CARD SYSTEM - COMPLETE DATABASE SCHEMA
-- Username-based authentication with admin approval system
-- Run this script to create the complete database structure

-- ============================================================================
-- ENABLE EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- CREATE PROFILES TABLE (Username-based Authentication)
-- ============================================================================

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  employee_id text UNIQUE,
  email text,
  full_name text NOT NULL,
  phone text,
  role text DEFAULT 'artisan' CHECK (role IN ('admin', 'production', 'artisan', 'engineering_clerk', 'supervisor', 'worker')),
  approval_status text DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  approved_by uuid REFERENCES public.profiles(id),
  approved_at timestamp with time zone,
  rejection_reason text,
  avatar_url text,
  department text,
  shift text CHECK (shift IN ('morning', 'afternoon', 'night')),
  hire_date date,
  last_login_at timestamp with time zone,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE MACHINES TABLE
-- ============================================================================

CREATE TABLE public.machines (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  machine_code text UNIQUE NOT NULL,
  model_number text,
  serial_number text UNIQUE,
  manufacturer text,
  category text NOT NULL,
  status text DEFAULT 'operational' CHECK (status IN ('operational', 'maintenance', 'downtime', 'decommissioned')),
  location text NOT NULL,
  department text,
  installation_date date,
  last_maintenance_at timestamp with time zone,
  next_maintenance_at timestamp with time zone,
  maintenance_interval_days integer DEFAULT 30,
  specifications jsonb,
  operating_instructions text,
  safety_notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE INVENTORY TABLE
-- ============================================================================

CREATE TABLE public.inventory (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  part_number text UNIQUE NOT NULL,
  description text,
  category text NOT NULL,
  quantity integer DEFAULT 0 CHECK (quantity >= 0),
  min_stock_level integer DEFAULT 5,
  max_stock_level integer,
  unit text DEFAULT 'pcs',
  location text,
  bin_location text,
  cost_per_unit decimal(10,2),
  supplier text,
  supplier_part_number text,
  last_restocked_at timestamp with time zone,
  expiry_date date,
  is_consumable boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE JOBS TABLE (Digital Job Cards)
-- ============================================================================

CREATE TABLE public.jobs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_code text UNIQUE NOT NULL,
  title text NOT NULL,
  description text,
  machine_id uuid REFERENCES public.machines(id),
  machine_name text NOT NULL,
  location text NOT NULL,
  problem_description text NOT NULL,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent', 'critical')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed', 'approved', 'rejected', 'cancelled')),
  job_type text DEFAULT 'maintenance' CHECK (job_type IN ('maintenance', 'repair', 'inspection', 'installation', 'calibration')),
  assigned_to uuid REFERENCES public.profiles(id),
  created_by uuid REFERENCES public.profiles(id),
  approved_by uuid REFERENCES public.profiles(id),
  supervisor_id uuid REFERENCES public.profiles(id),
  estimated_duration_hours decimal(5,2),
  actual_duration_hours decimal(5,2),
  scheduled_start_time timestamp with time zone,
  actual_start_time timestamp with time zone,
  scheduled_end_time timestamp with time zone,
  actual_end_time timestamp with time zone,
  work_done text[],
  approval_notes text,
  rejection_reason text,
  materials_used jsonb,
  tools_used text[],
  safety_notes text,
  completion_notes text,
  quality_rating integer CHECK (quality_rating BETWEEN 1 AND 5),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE JOB STEPS TABLE
-- ============================================================================

CREATE TABLE public.job_steps (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id uuid REFERENCES public.jobs(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  step_order integer NOT NULL DEFAULT 1,
  is_completed boolean DEFAULT false,
  completed_at timestamp with time zone,
  completed_by uuid REFERENCES public.profiles(id),
  estimated_duration_minutes integer,
  actual_duration_minutes integer,
  image_url text,
  notes text,
  safety_requirements text,
  tools_required text[],
  materials_required text[],
  quality_check_required boolean DEFAULT false,
  quality_check_passed boolean,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE MAINTENANCE SCHEDULES TABLE
-- ============================================================================

CREATE TABLE public.maintenance_schedules (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  machine_id uuid REFERENCES public.machines(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  schedule_type text DEFAULT 'preventive' CHECK (schedule_type IN ('preventive', 'predictive', 'corrective')),
  frequency text NOT NULL CHECK (frequency IN ('daily', 'weekly', 'bi-weekly', 'monthly', 'quarterly', 'semi-annual', 'annual')),
  frequency_days integer NOT NULL,
  next_due_date timestamp with time zone NOT NULL,
  last_completed_at timestamp with time zone,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  estimated_duration_hours decimal(5,2),
  assigned_department text,
  instructions text,
  checklist_items text[],
  required_parts text[],
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE INVENTORY TRANSACTIONS TABLE
-- ============================================================================

CREATE TABLE public.inventory_transactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id uuid REFERENCES public.inventory(id) ON DELETE CASCADE,
  job_id uuid REFERENCES public.jobs(id),
  transaction_type text NOT NULL CHECK (transaction_type IN ('in', 'out', 'adjustment', 'return')),
  quantity integer NOT NULL,
  unit_cost decimal(10,2),
  total_cost decimal(10,2),
  reference_number text,
  notes text,
  performed_by uuid REFERENCES public.profiles(id),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE USER APPROVAL NOTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE public.user_approval_notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  admin_id uuid REFERENCES public.profiles(id),
  notification_type text CHECK (notification_type IN ('new_registration', 'approval_request', 'status_change')),
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  action_required boolean DEFAULT false,
  metadata jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- ============================================================================
-- CREATE SYSTEM NOTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE public.system_notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info' CHECK (type IN ('info', 'warning', 'error', 'success')),
  category text DEFAULT 'general' CHECK (category IN ('general', 'maintenance', 'inventory', 'jobs', 'system')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  target_roles text[] DEFAULT ARRAY['admin'],
  is_active boolean DEFAULT true,
  expires_at timestamp with time zone,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE AUDIT LOG TABLE
-- ============================================================================

CREATE TABLE public.audit_log (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name text NOT NULL,
  record_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values jsonb,
  new_values jsonb,
  changed_fields text[],
  user_id uuid REFERENCES public.profiles(id),
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

-- Profiles indexes
CREATE INDEX idx_profiles_username ON public.profiles(username);
CREATE INDEX idx_profiles_employee_id ON public.profiles(employee_id);
CREATE INDEX idx_profiles_approval_status ON public.profiles(approval_status);
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_department ON public.profiles(department);
CREATE INDEX idx_profiles_is_active ON public.profiles(is_active);

-- Machines indexes
CREATE INDEX idx_machines_machine_code ON public.machines(machine_code);
CREATE INDEX idx_machines_status ON public.machines(status);
CREATE INDEX idx_machines_category ON public.machines(category);
CREATE INDEX idx_machines_location ON public.machines(location);
CREATE INDEX idx_machines_next_maintenance ON public.machines(next_maintenance_at);

-- Inventory indexes
CREATE INDEX idx_inventory_part_number ON public.inventory(part_number);
CREATE INDEX idx_inventory_category ON public.inventory(category);
CREATE INDEX idx_inventory_location ON public.inventory(location);
CREATE INDEX idx_inventory_low_stock ON public.inventory(quantity) WHERE quantity <= min_stock_level;

-- Jobs indexes
CREATE INDEX idx_jobs_job_code ON public.jobs(job_code);
CREATE INDEX idx_jobs_status ON public.jobs(status);
CREATE INDEX idx_jobs_priority ON public.jobs(priority);
CREATE INDEX idx_jobs_assigned_to ON public.jobs(assigned_to);
CREATE INDEX idx_jobs_created_by ON public.jobs(created_by);
CREATE INDEX idx_jobs_machine_id ON public.jobs(machine_id);
CREATE INDEX idx_jobs_scheduled_start ON public.jobs(scheduled_start_time);
CREATE INDEX idx_jobs_created_at ON public.jobs(created_at);

-- Job steps indexes
CREATE INDEX idx_job_steps_job_id ON public.job_steps(job_id);
CREATE INDEX idx_job_steps_completed ON public.job_steps(is_completed);
CREATE INDEX idx_job_steps_order ON public.job_steps(job_id, step_order);

-- Maintenance schedules indexes
CREATE INDEX idx_maintenance_schedules_machine_id ON public.maintenance_schedules(machine_id);
CREATE INDEX idx_maintenance_schedules_next_due ON public.maintenance_schedules(next_due_date);
CREATE INDEX idx_maintenance_schedules_active ON public.maintenance_schedules(is_active);

-- Inventory transactions indexes
CREATE INDEX idx_inventory_transactions_inventory_id ON public.inventory_transactions(inventory_id);
CREATE INDEX idx_inventory_transactions_job_id ON public.inventory_transactions(job_id);
CREATE INDEX idx_inventory_transactions_type ON public.inventory_transactions(transaction_type);
CREATE INDEX idx_inventory_transactions_date ON public.inventory_transactions(created_at);

-- Notifications indexes
CREATE INDEX idx_user_notifications_admin_id ON public.user_approval_notifications(admin_id);
CREATE INDEX idx_user_notifications_is_read ON public.user_approval_notifications(is_read);
CREATE INDEX idx_system_notifications_active ON public.system_notifications(is_active);
CREATE INDEX idx_system_notifications_expires ON public.system_notifications(expires_at);

-- Audit log indexes
CREATE INDEX idx_audit_log_table_record ON public.audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX idx_audit_log_created_at ON public.audit_log(created_at);

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 'Database schema created successfully!' as status,
       'All tables, indexes, and constraints are in place' as message;