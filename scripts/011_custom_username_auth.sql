-- CUSTOM USERNAME-BASED AUTHENTICATION SYSTEM
-- Completely bypass email requirements for users without real emails

-- ============================================================================
-- CREATE CUSTOM AUTHENTICATION FUNCTIONS
-- ============================================================================

-- Function to authenticate user by username and password
CREATE OR REPLACE FUNCTION public.authenticate_user_by_username(
  input_username text,
  input_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  user_record record;
  auth_result jsonb;
BEGIN
  -- Find user by username
  SELECT 
    au.id,
    au.email,
    au.encrypted_password,
    p.username,
    p.approval_status,
    p.role,
    p.full_name
  INTO user_record
  FROM auth.users au
  JOIN public.profiles p ON au.id = p.id
  WHERE p.username = input_username
  LIMIT 1;
  
  -- Check if user exists
  IF user_record.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'User not found',
      'error_code', 'USER_NOT_FOUND'
    );
  END IF;
  
  -- Check if user is approved
  IF user_record.approval_status != 'approved' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Account pending approval',
      'error_code', 'PENDING_APPROVAL',
      'approval_status', user_record.approval_status
    );
  END IF;
  
  -- Verify password using Supabase's built-in password verification
  -- Note: This is a simplified approach - in production you might want more security
  IF crypt(input_password, user_record.encrypted_password) = user_record.encrypted_password THEN
    -- Password is correct
    RETURN jsonb_build_object(
      'success', true,
      'user_id', user_record.id,
      'email', user_record.email,
      'username', user_record.username,
      'role', user_record.role,
      'full_name', user_record.full_name,
      'approval_status', user_record.approval_status
    );
  ELSE
    -- Password is incorrect
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invalid password',
      'error_code', 'INVALID_PASSWORD'
    );
  END IF;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Authentication error: ' || SQLERRM,
      'error_code', 'AUTH_ERROR'
    );
END;
$function$;

-- Function to create session token (simplified approach)
CREATE OR REPLACE FUNCTION public.create_user_session(user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  session_token text;
  expires_at timestamp with time zone;
BEGIN
  -- Generate a simple session token (in production, use proper JWT)
  session_token := encode(digest(user_id::text || extract(epoch from now())::text || random()::text, 'sha256'), 'hex');
  expires_at := now() + interval '24 hours';
  
  -- Store session in a custom table (we'll create this)
  INSERT INTO public.user_sessions (user_id, session_token, expires_at)
  VALUES (user_id, session_token, expires_at)
  ON CONFLICT (user_id) DO UPDATE SET
    session_token = EXCLUDED.session_token,
    expires_at = EXCLUDED.expires_at,
    updated_at = now();
  
  RETURN jsonb_build_object(
    'session_token', session_token,
    'expires_at', expires_at,
    'user_id', user_id
  );
END;
$function$;

-- ============================================================================
-- CREATE USER SESSIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_sessions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_token text UNIQUE NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id)
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON public.user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires ON public.user_sessions(expires_at);

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.authenticate_user_by_username(text, text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.create_user_session(uuid) TO authenticated, anon;
GRANT ALL ON public.user_sessions TO authenticated;

-- ============================================================================
-- ENSURE ALL USERS HAVE PLACEHOLDER EMAILS AND ARE CONFIRMED
-- ============================================================================

-- Update any users without proper email format
UPDATE auth.users 
SET 
  email = CASE 
    WHEN email IS NULL OR email = '' THEN 
      COALESCE(
        (SELECT username FROM public.profiles WHERE id = auth.users.id),
        'user' || substring(id::text from 1 for 8)
      ) || '@megapak.co.zw'
    ELSE email
  END,
  email_confirmed_at = COALESCE(email_confirmed_at, created_at, now()),
  updated_at = now()
WHERE email_confirmed_at IS NULL OR email IS NULL OR email = '';

-- ============================================================================
-- TEST THE CUSTOM AUTHENTICATION
-- ============================================================================

-- Test function (replace 'testuser' with actual username)
SELECT 
  'CUSTOM AUTH TEST' as test_name,
  public.authenticate_user_by_username('praisetech1', 'testpassword') as result;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'CUSTOM USERNAME AUTH CREATED' as status,
  'Users can now authenticate with username/password without real emails' as message,
  'Admin approval is the only security gate' as security_model;