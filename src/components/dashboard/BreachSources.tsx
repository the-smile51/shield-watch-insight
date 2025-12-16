import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "lucide-react";

interface BreachSource {
  name: string;
  total_records: number;
}

export function BreachSources() {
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
          source: s.name,
          count: Number(s.total_records) || 0,
        })));
      }
      setLoading(false);
    };

    fetchSources();
  }, []);

  return (
    <div className="glass-panel p-6 animate-fade-in">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Top Breach Sources
      </h3>
      {loading ? (
        <div className="h-48 flex items-center justify-center text-muted-foreground">
          Loading...
        </div>
      ) : data.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center">
          <Database className="h-8 w-8 text-muted-foreground/50 mb-2" />
          <p className="text-sm text-muted-foreground">No breach sources added</p>
        </div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 16%)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(222, 30%, 16%)" }}
                tickLine={false}
              />
              <YAxis
                dataKey="source"
                type="category"
                tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(222, 30%, 16%)" }}
                tickLine={false}
                width={100}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222, 47%, 10%)",
                  border: "1px solid hsl(222, 30%, 20%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" fill="hsl(187, 85%, 53%)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
