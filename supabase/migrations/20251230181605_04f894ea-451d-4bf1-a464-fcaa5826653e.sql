-- Add input validation to SECURITY DEFINER functions
-- Drop and recreate has_role with validation
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Input validation: _user_id and _role are strongly typed by Postgres
  -- UUID type ensures proper format, app_role enum ensures valid role values
  -- Return false for null inputs rather than allowing potential null handling issues
  IF _user_id IS NULL OR _role IS NULL THEN
    RETURN FALSE;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
END;
$$;

-- Drop and recreate has_any_role with validation  
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Input validation: return false for null input
  IF _user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
  );
END;
$$;

-- Drop and recreate handle_new_user with input validation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _full_name text;
BEGIN
  -- Validate that NEW.id exists (should always be true in a trigger)
  IF NEW.id IS NULL THEN
    RAISE EXCEPTION 'User ID cannot be null';
  END IF;
  
  -- Extract and sanitize full_name from metadata
  -- Limit to 200 characters and strip potentially dangerous characters
  _full_name := COALESCE(
    LEFT(
      regexp_replace(
        NEW.raw_user_meta_data ->> 'full_name',
        '[<>"\x00-\x1F]', -- Remove control chars and HTML-like chars
        '',
        'g'
      ),
      200
    ),
    ''
  );
  
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, _full_name);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'read_only');
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't prevent user creation
    RAISE WARNING 'handle_new_user failed for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Add comment documenting the security considerations
COMMENT ON FUNCTION public.has_role IS 'Checks if user has specific role. SECURITY DEFINER - bypasses RLS. Requires careful review before modification.';
COMMENT ON FUNCTION public.has_any_role IS 'Checks if user has any role. SECURITY DEFINER - bypasses RLS. Requires careful review before modification.';
COMMENT ON FUNCTION public.handle_new_user IS 'Trigger function for new user creation. SECURITY DEFINER - bypasses RLS. Input is validated and sanitized.';