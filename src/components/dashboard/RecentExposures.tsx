import { forwardRef, useEffect, useState } from "react";
import { ExternalLink, Database, Mail, User, Phone, Key, Globe, CreditCard, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

type RiskLevel = "low" | "medium" | "high" | "critical";
type ExposureType = "email" | "username" | "phone" | "password_hash" | "ip_address" | "financial" | "personal_info";

interface Exposure {
  id: string;
  identifier_masked: string;
  identifier_type: ExposureType;
  risk_level: RiskLevel;
  has_password_hash: boolean;
  discovered_at: string;
  breach_sources?: {
    name: string;
  } | null;
}

const riskStyles: Record<RiskLevel, string> = {
  critical: "risk-critical",
  high: "risk-high",
  medium: "risk-medium",
  low: "risk-low",
};

const typeIcons: Record<ExposureType, typeof Mail> = {
  email: Mail,
  username: User,
  phone: Phone,
  password_hash: Key,
  ip_address: Globe,
  financial: CreditCard,
  personal_info: UserCircle,
};

export const RecentExposures = forwardRef<HTMLDivElement>((_, ref) => {
  const [exposures, setExposures] = useState<Exposure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExposures = async () => {
      const { data, error } = await supabase
        .from("exposures")
        .select(`
          id,
          identifier_masked,
          identifier_type,
          risk_level,
          has_password_hash,
          discovered_at,
          breach_sources (name)
        `)
        .order("discovered_at", { ascending: false })
        .limit(5);

      if (!error && data) {
        setExposures(data as Exposure[]);
      }
      setLoading(false);
    };

    fetchExposures();
  }, []);

  const getDataTypes = (exp: Exposure) => {
    const types = [exp.identifier_type.replace("_", " ")];
    if (exp.has_password_hash) types.push("Hash");
    return types;
  };

  const TypeIcon = (type: ExposureType) => {
    const Icon = typeIcons[type] || Database;
    return <Icon className="h-4 w-4" />;
  };

  return (
    <div ref={ref} className="glass-panel animate-fade-in">
      <div className="flex items-center justify-between p-6 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Recent Exposures
          </h3>
        </div>
        <Link to="/exposures">
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
            View All
            <ExternalLink className="ml-1.5 h-3 w-3" />
          </Button>
        </Link>
      </div>
      
      {loading ? (
        <div className="p-6 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : exposures.length === 0 ? (
        <div className="p-8 text-center">
          <Database className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No exposures detected yet</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Start monitoring to see data here</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Identifier</th>
                <th>Source</th>
                <th>Date</th>
                <th>Data Types</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {exposures.map((exposure) => (
                <tr key={exposure.id} className="cursor-pointer hover:bg-muted/30 transition-colors">
                  <td>
                    <div className="p-2 rounded-lg bg-muted/50 w-fit">
                      {TypeIcon(exposure.identifier_type)}
                    </div>
                  </td>
                  <td className="mono-text text-primary font-medium">{exposure.identifier_masked}</td>
                  <td className="text-muted-foreground">{exposure.breach_sources?.name || "Unknown"}</td>
                  <td className="text-muted-foreground text-sm">
                    {format(new Date(exposure.discovered_at), "MMM dd, yyyy")}
                  </td>
                  <td>
                    <div className="flex gap-1 flex-wrap">
                      {getDataTypes(exposure).map((type) => (
                        <span
                          key={type}
                          className="px-2 py-0.5 text-[10px] rounded-full bg-secondary text-muted-foreground capitalize font-medium"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={cn("risk-badge", riskStyles[exposure.risk_level])}>
                      {exposure.risk_level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
});

RecentExposures.displayName = "RecentExposures";
