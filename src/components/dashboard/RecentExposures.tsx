import { useEffect, useState } from "react";
import { ExternalLink, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Link } from "react-router-dom";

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

export function RecentExposures() {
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

  return (
    <div className="glass-panel animate-fade-in">
      <div className="flex items-center justify-between p-6 border-b border-border/50">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Recent Exposures
        </h3>
        <Link to="/exposures">
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
            View All
            <ExternalLink className="ml-1.5 h-3 w-3" />
          </Button>
        </Link>
      </div>
      
      {loading ? (
        <div className="p-8 text-center text-muted-foreground">Loading...</div>
      ) : exposures.length === 0 ? (
        <div className="p-8 text-center">
          <Database className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No exposures detected yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Identifier</th>
                <th>Source</th>
                <th>Date</th>
                <th>Data Types</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {exposures.map((exposure) => (
                <tr key={exposure.id} className="cursor-pointer">
                  <td className="mono-text text-primary">{exposure.id.slice(0, 8)}</td>
                  <td className="mono-text">{exposure.identifier_masked}</td>
                  <td>{exposure.breach_sources?.name || "Unknown"}</td>
                  <td className="text-muted-foreground">
                    {format(new Date(exposure.discovered_at), "yyyy-MM-dd")}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      {getDataTypes(exposure).map((type) => (
                        <span
                          key={type}
                          className="px-2 py-0.5 text-[10px] rounded bg-secondary text-muted-foreground capitalize"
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
}
