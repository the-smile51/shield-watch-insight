import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Database,
  Shield,
  Activity,
  Settings,
  FileText,
  Users,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Search", href: "/search", icon: Search },
  { name: "Exposures", href: "/exposures", icon: Database },
  { name: "Risk Analysis", href: "/risk", icon: AlertTriangle },
  { name: "Activity Log", href: "/activity", icon: Activity },
  { name: "Reports", href: "/reports", icon: FileText },
];

const management = [
  { name: "Users", href: "/users", icon: Users },
  { name: "Security", href: "/security", icon: Shield },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-6 border-b border-sidebar-border">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <span className="text-lg font-semibold text-foreground tracking-tight">
              SENTINEL
            </span>
            <span className="block text-[10px] text-muted-foreground uppercase tracking-widest">
              Data Exposure Monitor
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          <div className="mb-2 px-3">
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
              Intelligence
            </span>
          </div>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-primary border border-primary/20"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4", isActive && "text-primary")} />
                {item.name}
              </Link>
            );
          })}

          <div className="mb-2 mt-6 px-3">
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
              Management
            </span>
          </div>
          {management.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-primary border border-primary/20"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4", isActive && "text-primary")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Status */}
        <div className="border-t border-sidebar-border p-4">
          <div className="glass-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">System Status</span>
              <span className="flex items-center gap-1.5 text-xs text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                Operational
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground">
              Last sync: 2 minutes ago
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
