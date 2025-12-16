import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Database, Search, Filter, Download, AlertTriangle, Shield, Mail, User, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

type RiskLevel = "low" | "medium" | "high" | "critical";
type ExposureType = "email" | "username" | "phone" | "password_hash" | "ip_address" | "financial" | "personal_info";

interface Exposure {
  id: string;
  identifier_hash: string;
  identifier_masked: string;
  identifier_type: ExposureType;
  breach_source_id: string | null;
  risk_level: RiskLevel;
  has_password_hash: boolean;
  hash_type: string | null;
  breach_date: string | null;
  discovered_at: string;
  metadata: Record<string, unknown>;
  created_at: string;
  breach_sources?: {
    name: string;
  } | null;
}

export default function Exposures() {
  const [exposures, setExposures] = useState<Exposure[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchExposures = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("exposures")
      .select(`
        *,
        breach_sources (name)
      `)
      .order("discovered_at", { ascending: false })
      .limit(100);

    if (!error && data) {
      setExposures(data as Exposure[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchExposures();
  }, []);

  const filteredExposures = exposures.filter(exp =>
    exp.identifier_masked.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exp.identifier_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRiskBadge = (level: RiskLevel) => {
    const styles: Record<RiskLevel, string> = {
      critical: "bg-risk-critical/20 text-risk-critical border-risk-critical/30",
      high: "bg-risk-high/20 text-risk-high border-risk-high/30",
      medium: "bg-risk-medium/20 text-risk-medium border-risk-medium/30",
      low: "bg-risk-low/20 text-risk-low border-risk-low/30",
    };
    return styles[level];
  };

  const getTypeIcon = (type: ExposureType) => {
    const icons: Record<ExposureType, React.ReactNode> = {
      email: <Mail className="h-4 w-4" />,
      username: <User className="h-4 w-4" />,
      phone: <Phone className="h-4 w-4" />,
      password_hash: <Shield className="h-4 w-4" />,
      ip_address: <Database className="h-4 w-4" />,
      financial: <AlertTriangle className="h-4 w-4" />,
      personal_info: <User className="h-4 w-4" />,
    };
    return icons[type];
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Exposures</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Detected data exposures from monitored sources
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel p-4 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exposures..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background/50"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {(["critical", "high", "medium", "low"] as const).map((level) => {
            const count = exposures.filter(e => e.risk_level === level).length;
            return (
              <div key={level} className="glass-panel p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground capitalize">{level}</span>
                  <Badge className={getRiskBadge(level)}>{count}</Badge>
                </div>
              </div>
            );
          })}
        </div>

        {/* Exposures List */}
        <div className="glass-panel rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading exposures...
            </div>
          ) : filteredExposures.length === 0 ? (
            <div className="p-8 text-center">
              <Database className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">No exposures detected</h3>
              <p className="text-sm text-muted-foreground">
                Exposures will appear here when detected from monitored sources
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/30">
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Type</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Identifier</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Source</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Risk</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Password</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Discovered</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExposures.map((exposure) => (
                    <tr key={exposure.id} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            {getTypeIcon(exposure.identifier_type)}
                          </div>
                          <span className="text-sm text-foreground capitalize">
                            {exposure.identifier_type.replace("_", " ")}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <code className="text-sm font-mono text-foreground/80">
                          {exposure.identifier_masked}
                        </code>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {exposure.breach_sources?.name || "Unknown"}
                      </td>
                      <td className="p-4">
                        <Badge className={getRiskBadge(exposure.risk_level)}>
                          {exposure.risk_level}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {exposure.has_password_hash ? (
                          <span className="text-xs px-2 py-1 rounded bg-risk-high/10 text-risk-high">
                            {exposure.hash_type || "Hash detected"}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">No</span>
                        )}
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {format(new Date(exposure.discovered_at), "MMM d, yyyy")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
