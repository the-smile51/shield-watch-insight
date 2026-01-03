import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isRTL } = useLanguage();

  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <Sidebar />
      <div className={cn(isRTL ? "pr-72" : "pl-72")}>
        <Header />
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
