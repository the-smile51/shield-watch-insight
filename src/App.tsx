import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ProtectedRoute, RoleBasedRoute } from "@/components/auth/RoleBasedRoute";
import Index from "./pages/Index";
import Search from "./pages/Search";
import Auth from "./pages/Auth";
import Exposures from "./pages/Exposures";
import Risk from "./pages/Risk";
import Activity from "./pages/Activity";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import Security from "./pages/Security";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import DatabaseConnections from "./pages/DatabaseConnections";

const queryClient = new QueryClient();

function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      
      {/* Routes accessible by any authenticated user */}
      <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      
      {/* Routes accessible by auditors, analysts, and admins */}
      <Route path="/search" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst", "auditor"]}>
          <Search />
        </RoleBasedRoute>
      } />
      <Route path="/exposures" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst", "auditor"]}>
          <Exposures />
        </RoleBasedRoute>
      } />
      <Route path="/risk" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst", "auditor"]}>
          <Risk />
        </RoleBasedRoute>
      } />
      <Route path="/reports" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst", "auditor"]}>
          <Reports />
        </RoleBasedRoute>
      } />
      
      {/* Routes accessible by analysts and admins only */}
      <Route path="/activity" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst"]}>
          <Activity />
        </RoleBasedRoute>
      } />
      <Route path="/security" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst"]}>
          <Security />
        </RoleBasedRoute>
      } />
      
      {/* Admin-only routes */}
      <Route path="/users" element={
        <RoleBasedRoute allowedRoles={["super_admin"]}>
          <Users />
        </RoleBasedRoute>
      } />
      <Route path="/databases" element={
        <RoleBasedRoute allowedRoles={["super_admin", "security_analyst"]}>
          <DatabaseConnections />
        </RoleBasedRoute>
      } />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
