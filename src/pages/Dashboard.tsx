import { Database, AlertTriangle, Shield, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RiskDistribution } from "@/components/dashboard/RiskDistribution";
import { ExposureTrend } from "@/components/dashboard/ExposureTrend";
import { RecentExposures } from "@/components/dashboard/RecentExposures";
import { BreachSources } from "@/components/dashboard/BreachSources";

export default function Dashboard() {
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
            value="37,891"
            change="+12.5% from last month"
            changeType="negative"
            icon={Database}
            iconColor="text-primary"
          />
          <StatCard
            title="Critical Alerts"
            value="24"
            change="-8% from last week"
            changeType="positive"
            icon={AlertTriangle}
            iconColor="text-destructive"
          />
          <StatCard
            title="Protected Assets"
            value="1,247"
            change="+156 this month"
            changeType="positive"
            icon={Shield}
            iconColor="text-success"
          />
          <StatCard
            title="Risk Score"
            value="72"
            change="Medium Risk Level"
            changeType="neutral"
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
