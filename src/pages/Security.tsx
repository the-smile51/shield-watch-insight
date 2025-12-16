import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Shield, Key, Lock, AlertTriangle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export default function Security() {
  const securityFeatures = [
    {
      title: "Multi-Factor Authentication",
      description: "Require MFA for all user accounts",
      icon: Key,
      enabled: true,
    },
    {
      title: "IP-Based Restrictions",
      description: "Limit access to specific IP ranges",
      icon: Lock,
      enabled: false,
    },
    {
      title: "Session Management",
      description: "Automatic session timeout after inactivity",
      icon: Shield,
      enabled: true,
    },
    {
      title: "Audit Logging",
      description: "Log all user activities for compliance",
      icon: AlertTriangle,
      enabled: true,
    },
  ];

  const complianceStatus = [
    { name: "GDPR", status: "compliant" },
    { name: "ISO 27001", status: "compliant" },
    { name: "SOC 2", status: "in_progress" },
    { name: "HIPAA", status: "not_applicable" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Security Settings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure security policies and compliance settings
            </p>
          </div>
        </div>

        {/* Security Features */}
        <div className="grid grid-cols-2 gap-4">
          {securityFeatures.map((feature) => (
            <div key={feature.title} className="glass-panel p-6 rounded-xl">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
                  </div>
                </div>
                <Switch checked={feature.enabled} />
              </div>
            </div>
          ))}
        </div>

        {/* Compliance Status */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50">
            <h3 className="text-lg font-semibold text-foreground">Compliance Status</h3>
          </div>
          <div className="p-4 space-y-4">
            {complianceStatus.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-sm font-medium text-foreground">{item.name}</span>
                <div className="flex items-center gap-2">
                  {item.status === "compliant" ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-xs text-success">Compliant</span>
                    </>
                  ) : item.status === "in_progress" ? (
                    <>
                      <AlertTriangle className="h-4 w-4 text-warning" />
                      <span className="text-xs text-warning">In Progress</span>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">N/A</span>
                  )}
                </div>
              </div>
            ))}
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
                <h3 className="text-lg font-semibold text-foreground">Data Encryption</h3>
                <p className="text-sm text-muted-foreground">AES-256 encryption enabled for all data at rest</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-success/10 text-success text-sm font-medium">
              Active
            </span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
