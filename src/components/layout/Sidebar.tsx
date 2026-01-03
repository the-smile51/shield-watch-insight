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
  User,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

export function Sidebar() {
  const location = useLocation();
  const { t, isRTL } = useLanguage();

  const navigation = [
    { name: t("nav.dashboard"), href: "/", icon: LayoutDashboard },
    { name: t("nav.search"), href: "/search", icon: Search },
    { name: t("nav.exposures"), href: "/exposures", icon: Database },
    { name: t("nav.risk"), href: "/risk", icon: AlertTriangle },
    { name: t("nav.activity"), href: "/activity", icon: Activity },
    { name: t("nav.reports"), href: "/reports", icon: FileText },
  ];

  const management = [
    { name: t("nav.users"), href: "/users", icon: Users },
    { name: t("nav.databases"), href: "/databases", icon: Database },
    { name: t("nav.security"), href: "/security", icon: Shield },
    { name: t("nav.settings"), href: "/settings", icon: Settings },
    { name: t("nav.profile"), href: "/profile", icon: User },
  ];

  return (
    <aside className={cn(
      "fixed top-0 z-40 h-screen w-72 bg-sidebar border-sidebar-border",
      isRTL ? "right-0 border-l" : "left-0 border-r"
    )}>
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-20 items-center gap-4 px-6 border-b border-sidebar-border">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent">
            <Zap className="h-6 w-6 text-primary-foreground" />
            <div className="absolute inset-0 rounded-2xl bg-primary/30 animate-pulse" />
          </div>
          <div>
            <span className="text-xl font-bold text-gradient tracking-tight">
              DeepLeak
            </span>
            <span className="block text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
              Threat Intelligence
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          <div className="mb-4 px-3">
            <span className="text-[11px] font-semibold text-primary uppercase tracking-[0.15em]">
              {t("sidebar.intelligence")}
            </span>
          </div>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "nav-link",
                  isActive ? "nav-link-active" : "nav-link-inactive"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "text-primary")} />
                <span>{item.name}</span>
                {isActive && (
                  <div className={cn("h-2 w-2 rounded-full bg-primary animate-pulse", isRTL ? "me-auto" : "ms-auto")} />
                )}
              </Link>
            );
          })}

          <div className="mb-4 mt-8 px-3">
            <span className="text-[11px] font-semibold text-accent uppercase tracking-[0.15em]">
              {t("sidebar.management")}
            </span>
          </div>
          {management.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "nav-link",
                  isActive ? "nav-link-active" : "nav-link-inactive"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "text-primary")} />
                <span>{item.name}</span>
                {isActive && (
                  <div className={cn("h-2 w-2 rounded-full bg-primary animate-pulse", isRTL ? "me-auto" : "ms-auto")} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Status */}
        <div className="border-t border-sidebar-border p-4">
          <div className="glass-panel p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground">{t("sidebar.systemStatus")}</span>
              <span className="flex items-center gap-2 text-xs font-semibold text-success">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
                </span>
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Last sync</span>
              <span className="font-mono">2 min ago</span>
            </div>
            <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-gradient-to-r from-primary to-accent rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
