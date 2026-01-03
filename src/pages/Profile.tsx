import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ChangePasswordDialog } from "@/components/profile/ChangePasswordDialog";
import { TwoFactorDialog } from "@/components/profile/TwoFactorDialog";
import { LanguageSelector } from "@/components/profile/LanguageSelector";
import { 
  User, 
  Mail, 
  Shield, 
  Camera, 
  Save, 
  Key,
  Calendar,
  CheckCircle2,
  Globe,
  ShieldCheck
} from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const { role } = useUserRole();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    avatar_url: "",
  });
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showTwoFactorDialog, setShowTwoFactorDialog] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  const userInitials = user?.email?.slice(0, 2).toUpperCase() || "U";

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (data && !error) {
        setProfile({
          full_name: data.full_name || "",
          avatar_url: data.avatar_url || "",
        });
      }
    };

    const check2FAStatus = async () => {
      try {
        const { data } = await supabase.auth.mfa.listFactors();
        const hasVerifiedTOTP = data?.totp?.some(factor => factor.status === "verified");
        setIs2FAEnabled(!!hasVerifiedTOTP);
      } catch (error) {
        console.error("Failed to check 2FA status");
      }
    };

    fetchProfile();
    check2FAStatus();
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    
    const { error } = await supabase
      .from("profiles")
      .upsert({
        user_id: user.id,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id'
      });

    if (error) {
      toast({
        title: t("common.error"),
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: t("common.success"),
        description: "Your profile has been successfully updated.",
      });
    }
    
    setLoading(false);
  };

  const getRoleBadge = (role: string | null) => {
    const roleConfig: Record<string, { label: string; className: string }> = {
      super_admin: { label: t("role.super_admin"), className: "bg-destructive/20 text-destructive border-destructive/40" },
      security_analyst: { label: t("role.security_analyst"), className: "bg-primary/20 text-primary border-primary/40" },
      auditor: { label: t("role.auditor"), className: "bg-warning/20 text-warning border-warning/40" },
      read_only: { label: t("role.read_only"), className: "bg-muted text-muted-foreground border-border" },
    };
    
    const config = roleConfig[role || "read_only"] || roleConfig.read_only;
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${config.className}`}>
        {config.label}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="page-header">
          <div className="relative z-10 flex items-center gap-6">
            <div className="relative group">
              <Avatar className="h-24 w-24 border-4 border-primary/30 shadow-xl">
                <AvatarImage src={profile.avatar_url} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-2xl font-bold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <button className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="h-6 w-6 text-foreground" />
              </button>
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {profile.full_name || t("profile.title")}
              </h1>
              <p className="text-muted-foreground mt-1">{user?.email}</p>
              <div className="mt-3">
                {getRoleBadge(role)}
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("profile.personalInfo")}</h2>
              <p className="text-sm text-muted-foreground">{t("profile.personalInfoDesc")}</p>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {t("profile.fullName")}
                </Label>
                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="h-12 bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {t("profile.email")}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="h-12 bg-background/50 opacity-70"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="avatarUrl" className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-muted-foreground" />
                {t("profile.avatarUrl")}
              </Label>
              <Input
                id="avatarUrl"
                placeholder="https://example.com/avatar.jpg"
                value={profile.avatar_url}
                onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
                className="h-12 bg-background/50"
              />
              <p className="text-xs text-muted-foreground">
                {t("profile.avatarUrlHint")}
              </p>
            </div>
          </div>
        </div>

        {/* Language Settings */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-accent/10">
              <Globe className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("language.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("language.description")}</p>
            </div>
          </div>

          <div className="max-w-xs">
            <LanguageSelector />
          </div>
        </div>

        {/* Account Security */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-accent/10">
              <Shield className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("security.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("security.description")}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-success/10">
                  <Key className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="font-medium">{t("security.password")}</p>
                  <p className="text-sm text-muted-foreground">{t("security.passwordHint")}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowPasswordDialog(true)}>
                {t("security.changePassword")}
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${is2FAEnabled ? "bg-success/10" : "bg-primary/10"}`}>
                  {is2FAEnabled ? (
                    <ShieldCheck className="h-5 w-5 text-success" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div>
                  <p className="font-medium">{t("security.2fa")}</p>
                  <p className="text-sm text-muted-foreground">
                    {is2FAEnabled ? t("security.2faEnabled") : t("security.2faHint")}
                  </p>
                </div>
              </div>
              <Button 
                variant={is2FAEnabled ? "destructive" : "outline"} 
                size="sm" 
                onClick={() => setShowTwoFactorDialog(true)}
              >
                {is2FAEnabled ? t("security.disable2fa") : t("security.enable2fa")}
              </Button>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-warning/10">
              <Calendar className="h-5 w-5 text-warning" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("account.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("account.description")}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-secondary/30 text-center">
              <p className="text-2xl font-bold text-gradient">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">{t("account.memberSince")}</p>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 text-center">
              <p className="text-2xl font-bold text-gradient">
                {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : "N/A"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">{t("account.lastLogin")}</p>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 text-center">
              <p className="text-2xl font-bold text-gradient">{t("account.active")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("account.status")}</p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="btn-primary-glow h-12 px-8"
          >
            <Save className="h-4 w-4 me-2" />
            {loading ? t("common.saving") : t("common.save")}
          </Button>
        </div>
      </div>

      {/* Dialogs */}
      <ChangePasswordDialog 
        open={showPasswordDialog} 
        onOpenChange={setShowPasswordDialog} 
      />
      <TwoFactorDialog 
        open={showTwoFactorDialog} 
        onOpenChange={setShowTwoFactorDialog}
        isEnabled={is2FAEnabled}
        onStatusChange={setIs2FAEnabled}
      />
    </DashboardLayout>
  );
}
