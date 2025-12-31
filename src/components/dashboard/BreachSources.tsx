import { forwardRef, useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Database, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface BreachSource {
  name: string;
  total_records: number;
}

export const BreachSources = forwardRef<HTMLDivElement>((_, ref) => {
  const [data, setData] = useState<{ source: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSources = async () => {
      const { data: sources, error } = await supabase
        .from("breach_sources")
        .select("name, total_records")
        .order("total_records", { ascending: false })
        .limit(5);

      if (!error && sources) {
        setData(sources.map((s: BreachSource) => ({
          source: s.name.length > 15 ? s.name.slice(0, 12) + "..." : s.name,
          count: Number(s.total_records) || 0,
        })));
      }
      setLoading(false);
    };

    fetchSources();
  }, []);

  return (
    <div ref={ref} className="glass-panel p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Top Breach Sources
        </h3>
      </div>
      
      {loading ? (
        <div className="h-48 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 flex-1" />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center">
          <Database className="h-10 w-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No breach sources added</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Add sources to track breaches</p>
        </div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--accent))" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
              />
              <YAxis
                dataKey="source"
                type="category"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
                width={80}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                }}
                formatter={(value: number) => [`${value.toLocaleString()} records`, "Total"]}
              />
              <Bar 
                dataKey="count" 
                fill="url(#barGradient)" 
                radius={[0, 6, 6, 0]}
                animationDuration={800}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
});

BreachSources.displayName = "BreachSources";
