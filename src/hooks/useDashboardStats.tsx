import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logSecureError } from "@/lib/errorUtils";

export interface DashboardStats {
  totalExposures: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  recentExposures: number;
  breachSources: number;
}

export interface RiskDistributionData {
  name: string;
  value: number;
  color: string;
}

export interface ExposureTrendData {
  month: string;
  exposures: number;
  resolved: number;
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [riskDistribution, setRiskDistribution] = useState<RiskDistributionData[]>([]);
  const [exposureTrend, setExposureTrend] = useState<ExposureTrendData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        // Fetch exposure counts by risk level
        const { data: exposures, error: exposuresError } = await supabase
          .from("exposures")
          .select("risk_level, discovered_at");

        if (exposuresError) throw exposuresError;

        // Count by risk level
        const riskCounts = {
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
        };

        const now = new Date();
        const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));
        let recentCount = 0;

        exposures?.forEach((exp) => {
          const level = exp.risk_level as keyof typeof riskCounts;
          if (riskCounts[level] !== undefined) {
            riskCounts[level]++;
          }
          if (exp.discovered_at && new Date(exp.discovered_at) > thirtyDaysAgo) {
            recentCount++;
          }
        });

        // Fetch breach sources count
        const { count: sourcesCount } = await supabase
          .from("breach_sources")
          .select("*", { count: "exact", head: true });

        const totalExposures = exposures?.length || 0;

        setStats({
          totalExposures,
          criticalCount: riskCounts.critical,
          highCount: riskCounts.high,
          mediumCount: riskCounts.medium,
          lowCount: riskCounts.low,
          recentExposures: recentCount,
          breachSources: sourcesCount || 0,
        });

        // Set risk distribution for chart
        setRiskDistribution([
          { name: "Critical", value: riskCounts.critical, color: "hsl(0, 72%, 51%)" },
          { name: "High", value: riskCounts.high, color: "hsl(25, 95%, 53%)" },
          { name: "Medium", value: riskCounts.medium, color: "hsl(38, 92%, 50%)" },
          { name: "Low", value: riskCounts.low, color: "hsl(142, 76%, 36%)" },
        ]);

        // Calculate monthly trends for the past 12 months
        const monthlyData: Record<string, { exposures: number; resolved: number }> = {};
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        // Initialize all months with 0
        months.forEach((month) => {
          monthlyData[month] = { exposures: 0, resolved: 0 };
        });

        // Count exposures per month
        exposures?.forEach((exp) => {
          if (exp.discovered_at) {
            const date = new Date(exp.discovered_at);
            const month = months[date.getMonth()];
            monthlyData[month].exposures++;
          }
        });

        // Convert to array format
        const trendData = months.map((month) => ({
          month,
          exposures: monthlyData[month].exposures,
          resolved: Math.floor(monthlyData[month].exposures * 0.75), // Simulated resolved count
        }));

        setExposureTrend(trendData);

      } catch (error) {
        logSecureError("Dashboard Stats", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchStats();
  }, []);

  return {
    stats,
    riskDistribution,
    exposureTrend,
    isLoading,
  };
}
