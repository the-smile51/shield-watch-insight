import { Search, User, LogOut, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";

export function Header() {
  const { user, signOut } = useAuth();
  const { t, isRTL } = useLanguage();

  const userInitials = user?.email?.slice(0, 2).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 h-20 border-b border-border bg-background/60 backdrop-blur-2xl">
      <div className="flex h-full items-center justify-between px-8">
        {/* Global Search */}
        <div className="relative w-[420px]">
          <Search className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground ${isRTL ? 'right-4' : 'left-4'}`} />
          <Input
            type="search"
            placeholder={t("header.search")}
            className={`h-12 bg-secondary/50 border-border/50 focus:border-primary/50 rounded-xl text-sm ${isRTL ? 'pr-11' : 'pl-11'}`}
          />
          <kbd className={`absolute top-1/2 -translate-y-1/2 pointer-events-none hidden sm:inline-flex h-6 select-none items-center gap-1 rounded-md border border-border bg-muted px-2 font-mono text-[10px] font-medium text-muted-foreground ${isRTL ? 'left-4' : 'right-4'}`}>
            ⌘K
          </kbd>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <NotificationCenter />

          {/* User Menu */}
          <div className={`flex items-center gap-4 ${isRTL ? 'pr-4 border-r' : 'pl-4 border-l'} border-border`}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-3 h-12 px-3 rounded-xl hover:bg-secondary/80">
                  <Avatar className="h-9 w-9 border-2 border-primary/30">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground font-semibold text-sm">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-start hidden md:block">
                    <div className="text-sm font-semibold">User</div>
                    <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                      {user?.email || "Not logged in"}
                    </div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2">
                <div className="px-2 py-3 mb-2 bg-secondary/50 rounded-lg">
                  <p className="text-sm font-medium">{user?.email}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Security Analyst</p>
                </div>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg">
                  <Link to="/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {t("header.profileSettings")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg">
                  <Link to="/settings" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    {t("header.preferences")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-2" />
                <DropdownMenuItem 
                  onClick={signOut} 
                  className="text-destructive cursor-pointer rounded-lg focus:text-destructive focus:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4 me-2" />
                  {t("header.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
