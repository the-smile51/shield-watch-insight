import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <Sidebar />
      <div className="pl-72">
        <Header />
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
