import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type AppRole = "super_admin" | "security_analyst" | "auditor" | "read_only";

interface UseUserRoleReturn {
  role: AppRole | null;
  loading: boolean;
  hasRole: (requiredRole: AppRole) => boolean;
  hasAnyRole: (requiredRoles: AppRole[]) => boolean;
  isAdmin: boolean;
  canManageUsers: boolean;
  canViewData: boolean;
  refetch: () => Promise<void>;
}

// Role hierarchy - higher index = more permissions
const ROLE_HIERARCHY: AppRole[] = ["read_only", "auditor", "security_analyst", "super_admin"];

export function useUserRole(): UseUserRoleReturn {
  const { user } = useAuth();
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRole = useCallback(async () => {
    if (!user?.id) {
      setRole(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching user role");
        setRole("read_only"); // Default to most restrictive
      } else {
        setRole(data?.role || "read_only");
      }
    } catch {
      setRole("read_only");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchRole();
  }, [fetchRole]);

  // Check if user has a specific role
  const hasRole = useCallback((requiredRole: AppRole): boolean => {
    if (!role) return false;
    return role === requiredRole;
  }, [role]);

  // Check if user has any of the required roles
  const hasAnyRole = useCallback((requiredRoles: AppRole[]): boolean => {
    if (!role) return false;
    return requiredRoles.includes(role);
  }, [role]);

  // Computed permissions
  const isAdmin = role === "super_admin";
  const canManageUsers = role === "super_admin";
  const canViewData = ROLE_HIERARCHY.indexOf(role || "read_only") >= ROLE_HIERARCHY.indexOf("auditor");

  return {
    role,
    loading,
    hasRole,
    hasAnyRole,
    isAdmin,
    canManageUsers,
    canViewData,
    refetch: fetchRole,
  };
}
