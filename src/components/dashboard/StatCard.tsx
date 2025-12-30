import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  iconColor?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  iconColor = "text-primary",
}: StatCardProps) {
  return (
    <div className="stat-card animate-fade-in group">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
          <p className="text-4xl font-bold tracking-tight text-gradient">
            {value}
          </p>
          {change && (
            <p
              className={cn(
                "mt-2 text-xs font-medium flex items-center gap-1.5",
                changeType === "positive" && "text-success",
                changeType === "negative" && "text-destructive",
                changeType === "neutral" && "text-muted-foreground"
              )}
            >
              <span className={cn(
                "inline-block w-1.5 h-1.5 rounded-full",
                changeType === "positive" && "bg-success",
                changeType === "negative" && "bg-destructive animate-pulse",
                changeType === "neutral" && "bg-muted-foreground"
              )} />
              {change}
            </p>
          )}
        </div>
        <div className={cn(
          "p-3.5 rounded-2xl bg-gradient-to-br from-secondary to-muted transition-all duration-300 group-hover:scale-110",
          iconColor
        )}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
