import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { source: "Collection #4", count: 12450 },
  { source: "LinkedIn 2023", count: 8920 },
  { source: "Adobe 2019", count: 6780 },
  { source: "Facebook 2021", count: 5430 },
  { source: "Twitter 2022", count: 4120 },
];

export function BreachSources() {
  return (
    <div className="glass-panel p-6 animate-fade-in">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Top Breach Sources
      </h3>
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
    </div>
  );
}
