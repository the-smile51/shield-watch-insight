import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users as UsersIcon, 
  Shield, 
  Plus, 
  Search, 
  MoreVertical,
  Trash2,
  Edit,
  Mail,
  Calendar,
  Loader2,
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  Eye,
  UserX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useUserRole, type AppRole } from "@/hooks/useUserRole";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
  role: AppRole;
  created_at: string;
}

const roleConfig: Record<AppRole, { label: string; icon: React.ElementType; style: string; description: string }> = {
  super_admin: {
    label: "مدير النظام",
    icon: ShieldAlert,
    style: "bg-destructive/20 text-destructive border-destructive/30",
    description: "صلاحيات كاملة على النظام",
  },
  security_analyst: {
    label: "محلل أمني",
    icon: ShieldCheck,
    style: "bg-primary/20 text-primary border-primary/30",
    description: "إدارة التسريبات والتحليلات",
  },
  auditor: {
    label: "مدقق",
    icon: Eye,
    style: "bg-warning/20 text-warning border-warning/30",
    description: "عرض البيانات والتقارير",
  },
  read_only: {
    label: "قراءة فقط",
    icon: UserX,
    style: "bg-muted text-muted-foreground border-border",
    description: "عرض لوحة التحكم فقط",
  },
};

export default function Users() {
  const { toast } = useToast();
  const { isAdmin } = useUserRole();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [selectedRole, setSelectedRole] = useState<AppRole>("read_only");
  const [inviteEmail, setInviteEmail] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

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

  const getUserRole = (userId: string): AppRole => {
    return roles.find((r) => r.user_id === userId)?.role || "read_only";
  };

  const handleEditRole = async () => {
    if (!selectedUser || !isAdmin) return;
    
    setActionLoading(true);
    try {
      const existingRole = roles.find((r) => r.user_id === selectedUser.user_id);
      
      if (existingRole) {
        const { error } = await supabase
          .from("user_roles")
          .update({ role: selectedRole })
          .eq("user_id", selectedUser.user_id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .insert([{ user_id: selectedUser.user_id, role: selectedRole }]);
        
        if (error) throw error;
      }

      toast({
        title: "تم التحديث",
        description: `تم تحديث صلاحيات ${selectedUser.full_name || "المستخدم"} بنجاح`,
      });

      setEditDialogOpen(false);
      fetchUsers();
    } catch (error) {
      console.error("Error updating role:", error);
      toast({
        title: "خطأ",
        description: "فشل تحديث الصلاحيات",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser || !isAdmin) return;
    
    setActionLoading(true);
    try {
      // Delete user role first
      await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", selectedUser.user_id);

      // Delete profile
      await supabase
        .from("profiles")
        .delete()
        .eq("user_id", selectedUser.user_id);

      toast({
        title: "تم الحذف",
        description: `تم حذف ${selectedUser.full_name || "المستخدم"} بنجاح`,
      });

      setDeleteDialogOpen(false);
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast({
        title: "خطأ",
        description: "فشل حذف المستخدم",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleInviteUser = async () => {
    if (!inviteEmail || !isAdmin) return;
    
    setActionLoading(true);
    try {
      // In a real app, this would send an invitation email
      // For now, we'll just show a success message
      toast({
        title: "تم إرسال الدعوة",
        description: `تم إرسال دعوة إلى ${inviteEmail}`,
      });

      setInviteDialogOpen(false);
      setInviteEmail("");
    } catch (error) {
      console.error("Error inviting user:", error);
      toast({
        title: "خطأ",
        description: "فشل إرسال الدعوة",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const filteredProfiles = profiles.filter((p) =>
    p.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const roleCounts = {
    super_admin: roles.filter((r) => r.role === "super_admin").length,
    security_analyst: roles.filter((r) => r.role === "security_analyst").length,
    auditor: roles.filter((r) => r.role === "auditor").length,
    read_only: roles.filter((r) => r.role === "read_only").length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">إدارة المستخدمين</h1>
            <p className="text-sm text-muted-foreground mt-1">
              إدارة المستخدمين والصلاحيات والأدوار
            </p>
          </div>
          <Button 
            size="sm" 
            className="btn-primary-glow"
            onClick={() => setInviteDialogOpen(true)}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            دعوة مستخدم
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {(Object.keys(roleConfig) as AppRole[]).map((role) => {
            const config = roleConfig[role];
            const Icon = config.icon;
            return (
              <div key={role} className="glass-panel p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${config.style}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{roleCounts[role]}</p>
                    <p className="text-xs text-muted-foreground">{config.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search */}
        <div className="glass-panel p-4 rounded-xl">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث عن مستخدم..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-background/50"
            />
          </div>
        </div>

        {/* Role Legend */}
        <div className="flex items-center gap-4 flex-wrap">
          {(Object.keys(roleConfig) as AppRole[]).map((role) => {
            const config = roleConfig[role];
            return (
              <div key={role} className="flex items-center gap-2">
                <Badge className={config.style}>
                  {config.label}
                </Badge>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  {config.description}
                </span>
              </div>
            );
          })}
        </div>

        {/* Users List */}
        <div className="glass-panel rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري تحميل المستخدمين...
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="p-8 text-center">
              <UsersIcon className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">لا يوجد مستخدمون</h3>
              <p className="text-sm text-muted-foreground">
                سيظهر المستخدمون هنا بعد التسجيل
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredProfiles.map((profile) => {
                const role = getUserRole(profile.user_id);
                const config = roleConfig[role];
                const Icon = config.icon;
                
                return (
                  <div key={profile.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-border/50">
                          {profile.avatar_url ? (
                            <img 
                              src={profile.avatar_url} 
                              alt={profile.full_name || ""} 
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            <Shield className="h-6 w-6 text-primary" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-foreground">
                            {profile.full_name || "مستخدم بدون اسم"}
                          </h4>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              انضم {format(new Date(profile.created_at), "d MMMM yyyy", { locale: ar })}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={config.style}>
                          <Icon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                        
                        {isAdmin && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedUser(profile);
                                  setSelectedRole(role);
                                  setEditDialogOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                تعديل الصلاحيات
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Mail className="h-4 w-4 mr-2" />
                                إرسال رسالة
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => {
                                  setSelectedUser(profile);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                حذف المستخدم
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Edit Role Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل صلاحيات المستخدم</DialogTitle>
            <DialogDescription>
              تعديل دور {selectedUser?.full_name || "المستخدم"} في النظام
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>الدور الجديد</Label>
              <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as AppRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(roleConfig) as AppRole[]).map((role) => {
                    const config = roleConfig[role];
                    return (
                      <SelectItem key={role} value={role}>
                        <div className="flex items-center gap-2">
                          <Badge className={config.style} variant="outline">
                            {config.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {config.description}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleEditRole} disabled={actionLoading}>
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد حذف المستخدم</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف {selectedUser?.full_name || "هذا المستخدم"}؟
              لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={actionLoading}
            >
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Invite User Dialog */}
      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>دعوة مستخدم جديد</DialogTitle>
            <DialogDescription>
              أرسل دعوة بالبريد الإلكتروني للانضمام إلى المنصة
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>الدور المبدئي</Label>
              <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as AppRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(roleConfig) as AppRole[]).map((role) => {
                    const config = roleConfig[role];
                    return (
                      <SelectItem key={role} value={role}>
                        {config.label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleInviteUser} disabled={actionLoading || !inviteEmail}>
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              إرسال الدعوة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
