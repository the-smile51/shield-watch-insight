import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Users as UsersIcon, Shield, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: "super_admin" | "security_analyst" | "auditor" | "read_only";
  created_at: string;
}

export default function Users() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    const [profilesRes, rolesRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("*"),
    ]);

    if (profilesRes.data) setProfiles(profilesRes.data);
    if (rolesRes.data) setRoles(rolesRes.data as UserRole[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const getUserRole = (userId: string) => {
    return roles.find((r) => r.user_id === userId)?.role || "read_only";
  };

  const getRoleBadge = (role: string) => {
    const styles: Record<string, string> = {
      super_admin: "bg-risk-critical/20 text-risk-critical border-risk-critical/30",
      security_analyst: "bg-primary/20 text-primary border-primary/30",
      auditor: "bg-risk-medium/20 text-risk-medium border-risk-medium/30",
      read_only: "bg-muted text-muted-foreground border-border",
    };
    return styles[role] || styles.read_only;
  };

  const filteredProfiles = profiles.filter((p) =>
    p.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">User Management</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage users and role-based access control
            </p>
          </div>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Invite User
          </Button>
        </div>

        {/* Search */}
        <div className="glass-panel p-4 rounded-xl">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-background/50"
            />
          </div>
        </div>

        {/* Role Legend */}
        <div className="flex items-center gap-4">
          {["super_admin", "security_analyst", "auditor", "read_only"].map((role) => (
            <div key={role} className="flex items-center gap-2">
              <Badge className={getRoleBadge(role)}>
                {role.replace("_", " ")}
              </Badge>
            </div>
          ))}
        </div>

        {/* Users List */}
        <div className="glass-panel rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading users...</div>
          ) : filteredProfiles.length === 0 ? (
            <div className="p-8 text-center">
              <UsersIcon className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">No users found</h3>
              <p className="text-sm text-muted-foreground">
                Users will appear here once they sign up
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredProfiles.map((profile) => {
                const role = getUserRole(profile.user_id);
                return (
                  <div key={profile.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Shield className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-foreground">
                            {profile.full_name || "Unnamed User"}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            Joined {format(new Date(profile.created_at), "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                      <Badge className={getRoleBadge(role)}>
                        {role.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
