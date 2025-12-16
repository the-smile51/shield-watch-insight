import { useEffect, useState } from "react";
import { Database, AlertTriangle, Shield, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RiskDistribution } from "@/components/dashboard/RiskDistribution";
import { ExposureTrend } from "@/components/dashboard/ExposureTrend";
import { RecentExposures } from "@/components/dashboard/RecentExposures";
import { BreachSources } from "@/components/dashboard/BreachSources";
import { supabase } from "@/integrations/supabase/client";

interface DashboardStats {
  totalExposures: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  breachSourcesCount: number;
  avgRiskScore: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalExposures: 0,
    criticalCount: 0,
    highCount: 0,
    mediumCount: 0,
    lowCount: 0,
    breachSourcesCount: 0,
    avgRiskScore: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      
      const [exposuresRes, sourcesRes, assessmentsRes] = await Promise.all([
        supabase.from("exposures").select("risk_level"),
        supabase.from("breach_sources").select("id"),
        supabase.from("risk_assessments").select("risk_score"),
      ]);

      const exposures = exposuresRes.data || [];
      const sources = sourcesRes.data || [];
      const assessments = assessmentsRes.data || [];

      setStats({
        totalExposures: exposures.length,
        criticalCount: exposures.filter(e => e.risk_level === "critical").length,
        highCount: exposures.filter(e => e.risk_level === "high").length,
        mediumCount: exposures.filter(e => e.risk_level === "medium").length,
        lowCount: exposures.filter(e => e.risk_level === "low").length,
        breachSourcesCount: sources.length,
        avgRiskScore: assessments.length > 0
          ? Math.round(assessments.reduce((acc, a) => acc + Number(a.risk_score), 0) / assessments.length)
          : 0,
      });
      
      setLoading(false);
    };

    fetchStats();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Intelligence Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time data exposure monitoring and risk assessment
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            Live monitoring active
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Exposures"
            value={loading ? "..." : stats.totalExposures.toLocaleString()}
            change={stats.totalExposures > 0 ? "Active monitoring" : "No exposures detected"}
            changeType="neutral"
            icon={Database}
            iconColor="text-primary"
          />
          <StatCard
            title="Critical Alerts"
            value={loading ? "..." : stats.criticalCount}
            change={stats.criticalCount > 0 ? "Requires attention" : "All clear"}
            changeType={stats.criticalCount > 0 ? "negative" : "positive"}
            icon={AlertTriangle}
            iconColor="text-destructive"
          />
          <StatCard
            title="Breach Sources"
            value={loading ? "..." : stats.breachSourcesCount}
            change="Monitored sources"
            changeType="neutral"
            icon={Shield}
            iconColor="text-success"
          />
          <StatCard
            title="Risk Score"
            value={loading ? "..." : stats.avgRiskScore}
            change={
              stats.avgRiskScore >= 75 ? "Critical Risk" :
              stats.avgRiskScore >= 50 ? "High Risk" :
              stats.avgRiskScore >= 25 ? "Medium Risk" : "Low Risk"
            }
            changeType={stats.avgRiskScore >= 50 ? "negative" : "neutral"}
            icon={TrendingUp}
            iconColor="text-warning"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <ExposureTrend />
          </div>
          <RiskDistribution />
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <RecentExposures />
          </div>
          <BreachSources />
        </div>
      </div>
    </DashboardLayout>
  );
}
