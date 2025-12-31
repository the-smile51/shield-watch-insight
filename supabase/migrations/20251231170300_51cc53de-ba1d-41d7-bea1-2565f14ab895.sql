-- Create notifications table for real-time alerts
CREATE TABLE public.notifications (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'critical', 'success')),
    is_read BOOLEAN NOT NULL DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    related_exposure_id UUID REFERENCES public.exposures(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
ON public.notifications
FOR SELECT
USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
ON public.notifications
FOR UPDATE
USING (auth.uid() = user_id);

-- System can insert notifications
CREATE POLICY "System can insert notifications"
ON public.notifications
FOR INSERT
WITH CHECK (true);

-- Admins can delete notifications
CREATE POLICY "Admins can delete notifications"
ON public.notifications
FOR DELETE
USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Create external database connections configuration table
CREATE TABLE public.external_db_connections (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    db_type TEXT NOT NULL CHECK (db_type IN ('mongodb', 'elasticsearch', 'postgresql', 'redis')),
    connection_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_status TEXT DEFAULT 'pending' CHECK (sync_status IN ('pending', 'syncing', 'success', 'error')),
    error_message TEXT,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.external_db_connections ENABLE ROW LEVEL SECURITY;

-- Only admins can manage external connections
CREATE POLICY "Admins can manage external connections"
ON public.external_db_connections
FOR ALL
USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Analysts can view connections
CREATE POLICY "Analysts can view connections"
ON public.external_db_connections
FOR SELECT
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'security_analyst'::app_role));

-- Create export history table
CREATE TABLE public.export_history (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    export_type TEXT NOT NULL CHECK (export_type IN ('csv', 'json', 'pdf')),
    file_name TEXT NOT NULL,
    file_size INTEGER,
    record_count INTEGER,
    filters JSONB DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    download_url TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.export_history ENABLE ROW LEVEL SECURITY;

-- Users can view their own exports
CREATE POLICY "Users can view own exports"
ON public.export_history
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create exports
CREATE POLICY "Users can create exports"
ON public.export_history
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Create function to notify on new exposure
CREATE OR REPLACE FUNCTION public.notify_on_new_exposure()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Get all super_admin and security_analyst users
    FOR admin_user_id IN 
        SELECT user_id FROM public.user_roles 
        WHERE role IN ('super_admin', 'security_analyst')
    LOOP
        INSERT INTO public.notifications (user_id, title, message, type, related_exposure_id, metadata)
        VALUES (
            admin_user_id,
            CASE 
                WHEN NEW.risk_level = 'critical' THEN '🚨 تسريب حرج جديد!'
                WHEN NEW.risk_level = 'high' THEN '⚠️ تسريب عالي الخطورة'
                ELSE '📢 تسريب جديد مكتشف'
            END,
            'تم اكتشاف تسريب جديد من نوع ' || NEW.identifier_type || ' بمستوى خطر ' || NEW.risk_level,
            CASE 
                WHEN NEW.risk_level IN ('critical', 'high') THEN 'critical'
                WHEN NEW.risk_level = 'medium' THEN 'warning'
                ELSE 'info'
            END,
            NEW.id,
            jsonb_build_object(
                'exposure_type', NEW.identifier_type,
                'risk_level', NEW.risk_level,
                'discovered_at', NEW.discovered_at
            )
        );
    END LOOP;
    
    RETURN NEW;
END;
$$;

-- Create trigger for new exposures
CREATE TRIGGER trigger_notify_new_exposure
AFTER INSERT ON public.exposures
FOR EACH ROW
EXECUTE FUNCTION public.notify_on_new_exposure();

-- Add indexes for performance
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_export_history_user_id ON public.export_history(user_id);
CREATE INDEX idx_external_db_connections_db_type ON public.external_db_connections(db_type);