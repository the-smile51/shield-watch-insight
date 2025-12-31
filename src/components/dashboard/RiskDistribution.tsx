import { forwardRef } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Loader2, PieChart as PieChartIcon } from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboardStats";

export const RiskDistribution = forwardRef<HTMLDivElement>((_, ref) => {
  const { riskDistribution, isLoading } = useDashboardStats();

  const hasData = riskDistribution.some(item => item.value > 0);

  return (
    <div ref={ref} className="glass-panel p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <PieChartIcon className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Risk Distribution
        </h3>
      </div>
      
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : !hasData ? (
        <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
          <PieChartIcon className="h-8 w-8 mb-2 opacity-50" />
          <span>No exposure data available</span>
        </div>
      ) : (
        <div className="flex items-center gap-6">
          <div className="h-40 w-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {riskDistribution.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                  }}
                  formatter={(value: number) => [`${value} exposures`, ""]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-3">
            {riskDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between group hover:bg-muted/30 p-2 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full ring-2 ring-offset-2 ring-offset-background"
                    style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}50` }}
                  />
                  <span className="text-sm">{item.name}</span>
                </div>
                <span className="text-sm font-bold mono-text">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

RiskDistribution.displayName = "RiskDistribution";
