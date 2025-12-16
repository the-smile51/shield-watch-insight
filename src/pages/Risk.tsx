import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { AlertTriangle, TrendingUp, TrendingDown, RefreshCw, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

interface RiskAssessment {
  id: string;
  domain: string | null;
  total_exposures: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  risk_score: number;
  assessed_at: string;
}

export default function Risk() {
  const [assessments, setAssessments] = useState<RiskAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssessments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("risk_assessments")
      .select("*")
      .order("assessed_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      setAssessments(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  const totalStats = assessments.reduce(
    (acc, a) => ({
      total: acc.total + a.total_exposures,
      critical: acc.critical + a.critical_count,
      high: acc.high + a.high_count,
      medium: acc.medium + a.medium_count,
      low: acc.low + a.low_count,
    }),
    { total: 0, critical: 0, high: 0, medium: 0, low: 0 }
  );

  const pieData = [
    { name: "Critical", value: totalStats.critical, color: "hsl(var(--risk-critical))" },
    { name: "High", value: totalStats.high, color: "hsl(var(--risk-high))" },
    { name: "Medium", value: totalStats.medium, color: "hsl(var(--risk-medium))" },
    { name: "Low", value: totalStats.low, color: "hsl(var(--risk-low))" },
  ].filter(d => d.value > 0);

  const avgRiskScore = assessments.length > 0
    ? (assessments.reduce((acc, a) => acc + Number(a.risk_score), 0) / assessments.length).toFixed(1)
    : "0";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Risk Analysis</h1>
            <p className="text-sm text-muted-foreground mt-1">
              AI-powered risk assessment and classification
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={fetchAssessments}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Risk Score Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="glass-panel p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">Risk Score</span>
              <AlertTriangle className="h-5 w-5 text-risk-high" />
            </div>
            <div className="text-3xl font-bold text-foreground">{avgRiskScore}</div>
            <p className="text-xs text-muted-foreground mt-1">Average across domains</p>
          </div>
          
          <div className="glass-panel p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">Total Exposures</span>
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div className="text-3xl font-bold text-foreground">{totalStats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all sources</p>
          </div>

          <div className="glass-panel p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">Critical Issues</span>
              <TrendingDown className="h-5 w-5 text-risk-critical" />
            </div>
            <div className="text-3xl font-bold text-risk-critical">{totalStats.critical}</div>
            <p className="text-xs text-muted-foreground mt-1">Require immediate action</p>
          </div>

          <div className="glass-panel p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">Domains Monitored</span>
              <AlertTriangle className="h-5 w-5 text-success" />
            </div>
            <div className="text-3xl font-bold text-foreground">{assessments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Under surveillance</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-xl">
            <h3 className="text-lg font-semibold text-foreground mb-4">Risk Distribution</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
            <div className="flex items-center justify-center gap-4 mt-4">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6 rounded-xl">
            <h3 className="text-lg font-semibold text-foreground mb-4">Exposure by Severity</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[totalStats]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="critical" name="Critical" fill="hsl(var(--risk-critical))" />
                <Bar dataKey="high" name="High" fill="hsl(var(--risk-high))" />
                <Bar dataKey="medium" name="Medium" fill="hsl(var(--risk-medium))" />
                <Bar dataKey="low" name="Low" fill="hsl(var(--risk-low))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Assessments Table */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h3 className="text-lg font-semibold text-foreground">Domain Assessments</h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading assessments...</div>
          ) : assessments.length === 0 ? (
            <div className="p-8 text-center">
              <AlertTriangle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">No risk assessments</h3>
              <p className="text-sm text-muted-foreground">
                Risk assessments will appear here when domains are analyzed
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/30">
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Domain</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Score</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Total</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Critical</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">High</th>
                    <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase">Assessed</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((assessment) => (
                    <tr key={assessment.id} className="border-b border-border/30 hover:bg-muted/20">
                      <td className="p-4 text-sm text-foreground font-medium">
                        {assessment.domain || "Global"}
                      </td>
                      <td className="p-4">
                        <span className={`text-sm font-bold ${
                          Number(assessment.risk_score) >= 75 ? "text-risk-critical" :
                          Number(assessment.risk_score) >= 50 ? "text-risk-high" :
                          Number(assessment.risk_score) >= 25 ? "text-risk-medium" : "text-risk-low"
                        }`}>
                          {assessment.risk_score}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">{assessment.total_exposures}</td>
                      <td className="p-4 text-sm text-risk-critical">{assessment.critical_count}</td>
                      <td className="p-4 text-sm text-risk-high">{assessment.high_count}</td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {format(new Date(assessment.assessed_at), "MMM d, yyyy")}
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
