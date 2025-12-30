-- Fix PUBLIC_DATA_EXPOSURE: Restrict RLS policies to require proper roles

-- Drop overly permissive SELECT policies
DROP POLICY IF EXISTS "Authenticated users can view breach sources" ON public.breach_sources;
DROP POLICY IF EXISTS "Authenticated users can view exposures" ON public.exposures;
DROP POLICY IF EXISTS "Authenticated users can view risk assessments" ON public.risk_assessments;
DROP POLICY IF EXISTS "Authenticated users can view activity logs" ON public.activity_logs;
DROP POLICY IF EXISTS "Users can insert activity logs" ON public.activity_logs;

-- Create role-based SELECT policies for breach_sources
CREATE POLICY "Analysts and admins can view breach sources"
ON public.breach_sources
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  has_role(auth.uid(), 'security_analyst'::app_role) OR 
  has_role(auth.uid(), 'auditor'::app_role)
);

-- Create role-based SELECT policies for exposures
CREATE POLICY "Analysts and admins can view exposures"
ON public.exposures
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  has_role(auth.uid(), 'security_analyst'::app_role) OR 
  has_role(auth.uid(), 'auditor'::app_role)
);

-- Create role-based SELECT policies for risk_assessments
CREATE POLICY "Analysts and admins can view risk assessments"
ON public.risk_assessments
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  has_role(auth.uid(), 'security_analyst'::app_role) OR 
  has_role(auth.uid(), 'auditor'::app_role)
);

-- Create role-based SELECT policies for activity_logs
-- Users can view their own logs, admins can view all
CREATE POLICY "Users can view own activity logs"
ON public.activity_logs
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id OR 
  has_role(auth.uid(), 'super_admin'::app_role)
);

-- Allow authenticated users to insert their own activity logs
CREATE POLICY "Users can insert own activity logs"
ON public.activity_logs
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);