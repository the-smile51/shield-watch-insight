import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Settings as SettingsIcon, Bell, Globe, Database, Webhook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure platform preferences and integrations
          </p>
        </div>

        {/* General Settings */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <SettingsIcon className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">General</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-foreground">Organization Name</Label>
                <Input placeholder="Your organization" className="bg-background/50" />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">Primary Domain</Label>
                <Input placeholder="example.com" className="bg-background/50" />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <Bell className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Notifications</h3>
          </div>
          <div className="p-6 space-y-4">
            {[
              { title: "Critical Exposures", description: "Immediate alerts for critical risk exposures" },
              { title: "Daily Summary", description: "Daily digest of new exposures and trends" },
              { title: "Weekly Report", description: "Comprehensive weekly security report" },
            ].map((item) => (
              <div key={item.title} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <span className="text-sm font-medium text-foreground">{item.title}</span>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch defaultChecked />
              </div>
            ))}
          </div>
        </div>

        {/* Integrations */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <Webhook className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Integrations</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: "SIEM Integration", icon: Database, status: "Not configured" },
                { name: "Jira", icon: Globe, status: "Not configured" },
                { name: "ServiceNow", icon: Globe, status: "Not configured" },
                { name: "Slack Notifications", icon: Bell, status: "Not configured" },
              ].map((integration) => (
                <div key={integration.name} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <integration.icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <span className="text-sm font-medium text-foreground">{integration.name}</span>
                      <p className="text-xs text-muted-foreground">{integration.status}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button>Save Changes</Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
