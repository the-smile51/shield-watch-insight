import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const exposures = [
  {
    id: "EXP-2024-1892",
    identifier: "j***@company.com",
    source: "Collection #4",
    date: "2024-12-14",
    risk: "critical",
    dataTypes: ["Email", "Hash"],
  },
  {
    id: "EXP-2024-1891",
    identifier: "admin@***.org",
    source: "LinkedIn 2023",
    date: "2024-12-14",
    risk: "high",
    dataTypes: ["Email", "Username"],
  },
  {
    id: "EXP-2024-1890",
    identifier: "user_***42",
    source: "Adobe 2019",
    date: "2024-12-13",
    risk: "medium",
    dataTypes: ["Username", "Hash"],
  },
  {
    id: "EXP-2024-1889",
    identifier: "m***@domain.io",
    source: "Public Dump",
    date: "2024-12-13",
    risk: "low",
    dataTypes: ["Email"],
  },
  {
    id: "EXP-2024-1888",
    identifier: "+1***555****",
    source: "Facebook 2021",
    date: "2024-12-12",
    risk: "high",
    dataTypes: ["Phone", "Name"],
  },
];

const riskStyles = {
  critical: "risk-critical",
  high: "risk-high",
  medium: "risk-medium",
  low: "risk-low",
};

export function RecentExposures() {
  return (
    <div className="glass-panel animate-fade-in">
      <div className="flex items-center justify-between p-6 border-b border-border/50">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Recent Exposures
        </h3>
        <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
          View All
          <ExternalLink className="ml-1.5 h-3 w-3" />
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Identifier</th>
              <th>Source</th>
              <th>Date</th>
              <th>Data Types</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {exposures.map((exposure) => (
              <tr key={exposure.id} className="cursor-pointer">
                <td className="mono-text text-primary">{exposure.id}</td>
                <td className="mono-text">{exposure.identifier}</td>
                <td>{exposure.source}</td>
                <td className="text-muted-foreground">{exposure.date}</td>
                <td>
                  <div className="flex gap-1">
                    {exposure.dataTypes.map((type) => (
                      <span
                        key={type}
                        className="px-2 py-0.5 text-[10px] rounded bg-secondary text-muted-foreground"
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className={cn("risk-badge", riskStyles[exposure.risk])}>
                    {exposure.risk}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
