import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Settings as SettingsIcon, Bell, Globe, Database, Webhook, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

interface NotificationSettings {
  criticalExposures: boolean;
  dailySummary: boolean;
  weeklyReport: boolean;
  newBreachSource: boolean;
}

interface GeneralSettings {
  organizationName: string;
  primaryDomain: string;
  timezone: string;
}

export default function Settings() {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>({
    organizationName: "",
    primaryDomain: "",
    timezone: "Asia/Riyadh",
  });
  
  const [notifications, setNotifications] = useState<NotificationSettings>({
    criticalExposures: true,
    dailySummary: true,
    weeklyReport: false,
    newBreachSource: true,
  });

  // Load settings from localStorage
  useEffect(() => {
    const savedGeneral = localStorage.getItem("generalSettings");
    const savedNotifications = localStorage.getItem("notificationSettings");
    
    if (savedGeneral) {
      setGeneralSettings(JSON.parse(savedGeneral));
    }
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
  }, []);

  const handleSave = async () => {
    setSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Save to localStorage
    localStorage.setItem("generalSettings", JSON.stringify(generalSettings));
    localStorage.setItem("notificationSettings", JSON.stringify(notifications));
    
    toast({
      title: "تم الحفظ",
      description: "تم حفظ الإعدادات بنجاح",
    });
    
    setSaving(false);
  };

  const notificationItems = [
    { 
      key: "criticalExposures" as keyof NotificationSettings,
      title: "التسريبات الحرجة", 
      description: "تنبيهات فورية للتسريبات عالية الخطورة" 
    },
    { 
      key: "dailySummary" as keyof NotificationSettings,
      title: "ملخص يومي", 
      description: "ملخص يومي للتسريبات الجديدة والاتجاهات" 
    },
    { 
      key: "weeklyReport" as keyof NotificationSettings,
      title: "تقرير أسبوعي", 
      description: "تقرير أمني شامل كل أسبوع" 
    },
    { 
      key: "newBreachSource" as keyof NotificationSettings,
      title: "مصادر جديدة", 
      description: "إشعار عند اكتشاف مصدر تسريب جديد" 
    },
  ];

  const integrations = [
    { name: "SIEM Integration", icon: Database, status: "غير مهيأ", configurable: true },
    { name: "Jira", icon: Globe, status: "غير مهيأ", configurable: true },
    { name: "ServiceNow", icon: Globe, status: "غير مهيأ", configurable: true },
    { name: "Slack Notifications", icon: Bell, status: "غير مهيأ", configurable: true },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">الإعدادات</h1>
            <p className="text-sm text-muted-foreground mt-1">
              تكوين تفضيلات المنصة والتكاملات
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

        {/* General Settings */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <SettingsIcon className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">عام</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-foreground">اسم المنظمة</Label>
                <Input 
                  placeholder="أدخل اسم منظمتك" 
                  className="bg-background/50"
                  value={generalSettings.organizationName}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, organizationName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">النطاق الأساسي</Label>
                <Input 
                  placeholder="example.com" 
                  className="bg-background/50"
                  value={generalSettings.primaryDomain}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, primaryDomain: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <Bell className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">الإشعارات</h3>
          </div>
          <div className="p-6 space-y-4">
            {notificationItems.map((item) => (
              <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <span className="text-sm font-medium text-foreground">{item.title}</span>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch 
                  checked={notifications[item.key]}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, [item.key]: checked })}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Integrations */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <Webhook className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">التكاملات</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {integrations.map((integration) => (
                <div key={integration.name} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <integration.icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <span className="text-sm font-medium text-foreground">{integration.name}</span>
                      <p className="text-xs text-muted-foreground">{integration.status}</p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => toast({ title: "قريباً", description: "هذه الميزة قيد التطوير" })}
                  >
                    تهيئة
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
