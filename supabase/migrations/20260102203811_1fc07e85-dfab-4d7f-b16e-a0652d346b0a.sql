-- Bootstrap profile + role for the currently authenticated user
-- Ensures the first ever user becomes super_admin, others default to read_only.

CREATE OR REPLACE FUNCTION public.bootstrap_current_user(_full_name text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_has_admin boolean;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Prevent race conditions during first-admin bootstrap
  PERFORM pg_advisory_xact_lock(91423001);

  SELECT EXISTS(
    SELECT 1 FROM public.user_roles WHERE role = 'super_admin'::public.app_role
  ) INTO v_has_admin;

  -- Create profile if missing
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (v_user_id, NULLIF(_full_name, ''))
  ON CONFLICT (user_id) DO UPDATE
    SET full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name);

  -- Create role if missing; first user becomes super_admin
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    v_user_id,
    CASE WHEN v_has_admin THEN 'read_only'::public.app_role ELSE 'super_admin'::public.app_role END
  )
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

REVOKE ALL ON FUNCTION public.bootstrap_current_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bootstrap_current_user(text) TO authenticated;

-- Helpful index for bootstrap check (fast EXISTS on role)
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles (role);

-- Ensure profiles has unique user_id for upsert safety
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_user_id_key'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);
  END IF;
END $$;