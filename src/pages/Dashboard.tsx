import { useEffect, useState } from "react";
import { Database, AlertTriangle, Shield, TrendingUp, Activity, Zap } from "lucide-react";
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
      <div className="space-y-8">
        {/* Page Header */}
        <div className="page-header">
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-xl bg-primary/20">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    Intelligence Dashboard
                  </h1>
                </div>
                <p className="text-muted-foreground max-w-xl">
                  Real-time data exposure monitoring and comprehensive threat intelligence analysis
                </p>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-success/10 border border-success/30">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-success" />
                </span>
                <span className="text-sm font-medium text-success">Live Monitoring Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
            change={stats.criticalCount > 0 ? "Requires immediate attention" : "All clear"}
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
              stats.avgRiskScore >= 75 ? "Critical Risk Level" :
              stats.avgRiskScore >= 50 ? "High Risk Level" :
              stats.avgRiskScore >= 25 ? "Medium Risk Level" : "Low Risk Level"
            }
            changeType={stats.avgRiskScore >= 50 ? "negative" : "neutral"}
            icon={TrendingUp}
            iconColor="text-warning"
          />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-4 text-center">
            <div className="text-3xl font-bold text-gradient">{stats.highCount}</div>
            <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">High Risk</div>
          </div>
          <div className="glass-panel p-4 text-center">
            <div className="text-3xl font-bold text-gradient">{stats.mediumCount}</div>
            <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Medium Risk</div>
          </div>
          <div className="glass-panel p-4 text-center">
            <div className="text-3xl font-bold text-gradient">{stats.lowCount}</div>
            <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Low Risk</div>
          </div>
          <div className="glass-panel p-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Real-time</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Monitoring</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ExposureTrend />
          </div>
          <RiskDistribution />
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RecentExposures />
          </div>
          <BreachSources />
        </div>
      </div>
    </DashboardLayout>
  );
}
