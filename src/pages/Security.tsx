import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Shield, Key, Lock, AlertTriangle, CheckCircle, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

interface SecurityFeature {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  enabled: boolean;
}

interface ComplianceStatus {
  name: string;
  status: "compliant" | "in_progress" | "not_applicable";
}

export default function Security() {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  
  const [securityFeatures, setSecurityFeatures] = useState<SecurityFeature[]>([
    {
      id: "mfa",
      title: "المصادقة الثنائية",
      description: "طلب المصادقة الثنائية لجميع حسابات المستخدمين",
      icon: Key,
      enabled: true,
    },
    {
      id: "ip_restriction",
      title: "تقييد IP",
      description: "تقييد الوصول لنطاقات IP محددة",
      icon: Lock,
      enabled: false,
    },
    {
      id: "session_management",
      title: "إدارة الجلسات",
      description: "انتهاء الجلسة التلقائي بعد فترة عدم النشاط",
      icon: Shield,
      enabled: true,
    },
    {
      id: "audit_logging",
      title: "سجل التدقيق",
      description: "تسجيل جميع أنشطة المستخدمين للامتثال",
      icon: AlertTriangle,
      enabled: true,
    },
  ]);

  const [complianceStatus, setComplianceStatus] = useState<ComplianceStatus[]>([
    { name: "GDPR", status: "compliant" },
    { name: "ISO 27001", status: "compliant" },
    { name: "SOC 2", status: "in_progress" },
    { name: "HIPAA", status: "not_applicable" },
  ]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("securityFeatures");
    if (saved) {
      const parsed = JSON.parse(saved);
      setSecurityFeatures(prev => prev.map(f => ({
        ...f,
        enabled: parsed[f.id] ?? f.enabled
      })));
    }
  }, []);

  const toggleFeature = (id: string) => {
    setSecurityFeatures(prev => prev.map(f => 
      f.id === id ? { ...f, enabled: !f.enabled } : f
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const settings = securityFeatures.reduce((acc, f) => ({ ...acc, [f.id]: f.enabled }), {});
    localStorage.setItem("securityFeatures", JSON.stringify(settings));
    
    toast({
      title: "تم الحفظ",
      description: "تم حفظ إعدادات الأمان بنجاح",
    });
    
    setSaving(false);
  };

  const getStatusLabel = (status: ComplianceStatus["status"]) => {
    switch (status) {
      case "compliant":
        return { label: "متوافق", className: "text-success" };
      case "in_progress":
        return { label: "قيد التنفيذ", className: "text-warning" };
      case "not_applicable":
        return { label: "غير منطبق", className: "text-muted-foreground" };
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">إعدادات الأمان</h1>
            <p className="text-sm text-muted-foreground mt-1">
              تكوين سياسات الأمان وإعدادات الامتثال
            </p>
          </div>
          <Button onClick={handleSave} disabled={saving} className="btn-primary-glow">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                حفظ التغييرات
              </>
            )}
          </Button>
        </div>

        {/* Security Features */}
        <div className="grid grid-cols-2 gap-4">
          {securityFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.id} className="glass-panel p-6 rounded-xl">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${feature.enabled ? "bg-primary/10" : "bg-muted"}`}>
                      <Icon className={`h-5 w-5 ${feature.enabled ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
                    </div>
                  </div>
                  <Switch 
                    checked={feature.enabled} 
                    onCheckedChange={() => toggleFeature(feature.id)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Compliance Status */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50">
            <h3 className="text-lg font-semibold text-foreground">حالة الامتثال</h3>
          </div>
          <div className="p-4 space-y-4">
            {complianceStatus.map((item) => {
              const statusInfo = getStatusLabel(item.status);
              return (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <span className="text-sm font-medium text-foreground">{item.name}</span>
                  <div className="flex items-center gap-2">
                    {item.status === "compliant" ? (
                      <CheckCircle className={`h-4 w-4 ${statusInfo.className}`} />
                    ) : item.status === "in_progress" ? (
                      <AlertTriangle className={`h-4 w-4 ${statusInfo.className}`} />
                    ) : null}
                    <span className={`text-xs ${statusInfo.className}`}>{statusInfo.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Encryption Status */}
        <div className="glass-panel p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Lock className="h-6 w-6 text-success" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">تشفير البيانات</h3>
                <p className="text-sm text-muted-foreground">تشفير AES-256 مفعل لجميع البيانات المخزنة</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-success/10 text-success text-sm font-medium">
              نشط
            </span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
