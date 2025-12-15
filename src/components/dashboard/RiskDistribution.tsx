import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const data = [
  { name: "Critical", value: 12, color: "hsl(0, 72%, 51%)" },
  { name: "High", value: 28, color: "hsl(25, 95%, 53%)" },
  { name: "Medium", value: 45, color: "hsl(38, 92%, 50%)" },
  { name: "Low", value: 89, color: "hsl(142, 76%, 36%)" },
];

export function RiskDistribution() {
  return (
    <div className="glass-panel p-6 animate-fade-in">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Risk Distribution
      </h3>
      <div className="flex items-center gap-6">
        <div className="h-40 w-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={65}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222, 47%, 10%)",
                  border: "1px solid hsl(222, 30%, 20%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-3">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm">{item.name}</span>
              </div>
              <span className="text-sm font-medium mono-text">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
