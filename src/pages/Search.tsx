import { useState, useEffect, useCallback } from "react";
import { Search as SearchIcon, Filter, Download, Clock, Command, Loader2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useExposureSearch, type SearchFilters } from "@/hooks/useExposureSearch";
import { format } from "date-fns";

const riskStyles: Record<string, string> = {
  critical: "risk-critical",
  high: "risk-high",
  medium: "risk-medium",
  low: "risk-low",
};

const dataTypeLabels: Record<string, string> = {
  email: "Email",
  username: "Username",
  phone: "Phone",
  password_hash: "Password Hash",
  ip_address: "IP Address",
  financial: "Financial",
  personal_info: "Personal Info",
};

export default function Search() {
  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    dataType: "all",
    riskLevel: "all",
    dateRange: "all",
  });
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const { results, isLoading, totalCount, search } = useExposureSearch();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Save search to recent
  const saveRecentSearch = useCallback((searchQuery: string) => {
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }, [recentSearches]);

  const handleSearch = useCallback(() => {
    if (query.trim()) {
      setHasSearched(true);
      saveRecentSearch(query.trim());
      search(query, filters);
    }
  }, [query, filters, search, saveRecentSearch]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("search-input")?.focus();
      }
      // Escape to clear
      if (e.key === "Escape") {
        setQuery("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleExport = () => {
    if (results.length === 0) return;
    
    const csv = [
      ["ID", "Identifier", "Type", "Has Password", "Source", "Breach Date", "Risk Level"].join(","),
      ...results.map(r => [
        r.id,
        r.identifier_masked,
        r.identifier_type,
        r.has_password_hash ? "Yes" : "No",
        r.breach_source?.name || "Unknown",
        r.breach_date || "N/A",
        r.risk_level,
      ].join(","))
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `exposures-${Date.now()}.csv`;
    a.click();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Exposure Search
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Search for exposed credentials and data indicators
          </p>
        </div>

        {/* Search Panel */}
        <div className="glass-panel-elevated p-6">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search-input"
                type="search"
                placeholder="Search by email, domain, username, or identifier..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-12 pr-20 h-12 text-base bg-secondary/50 border-border/50 focus:border-primary/50"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-muted-foreground">
                <Command className="h-3 w-3" />
                <span>K</span>
              </div>
            </div>
            <Button
              onClick={handleSearch}
              disabled={isLoading || !query.trim()}
              className="h-12 px-8 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Search"
              )}
            </Button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border/50">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select 
              value={filters.dataType} 
              onValueChange={(v) => setFilters(f => ({ ...f, dataType: v }))}
            >
              <SelectTrigger className="w-40 bg-secondary/50">
                <SelectValue placeholder="Data Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="username">Username</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="password_hash">Password Hash</SelectItem>
                <SelectItem value="ip_address">IP Address</SelectItem>
                <SelectItem value="financial">Financial</SelectItem>
                <SelectItem value="personal_info">Personal Info</SelectItem>
              </SelectContent>
            </Select>
            <Select 
              value={filters.riskLevel} 
              onValueChange={(v) => setFilters(f => ({ ...f, riskLevel: v }))}
            >
              <SelectTrigger className="w-40 bg-secondary/50">
                <SelectValue placeholder="Risk Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select 
              value={filters.dateRange} 
              onValueChange={(v) => setFilters(f => ({ ...f, dateRange: v }))}
            >
              <SelectTrigger className="w-48 bg-secondary/50">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="90d">Last 90 Days</SelectItem>
                <SelectItem value="1y">Last Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Recent Searches */}
          {!hasSearched && recentSearches.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <Clock className="h-3 w-3" />
                Recent Searches
              </div>
              <div className="flex gap-2 flex-wrap">
                {recentSearches.map((searchTerm) => (
                  <button
                    key={searchTerm}
                    onClick={() => {
                      setQuery(searchTerm);
                      setHasSearched(true);
                      search(searchTerm, filters);
                    }}
                    className="px-3 py-1.5 text-xs bg-secondary/50 hover:bg-secondary rounded-md transition-colors"
                  >
                    {searchTerm}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {hasSearched && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {isLoading ? (
                  "Searching..."
                ) : (
                  <>
                    Found <span className="text-foreground font-medium">{totalCount} results</span> for "{query}"
                  </>
                )}
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleExport}
                disabled={results.length === 0}
              >
                <Download className="h-3.5 w-3.5 mr-2" />
                Export Results
              </Button>
            </div>

            <div className="glass-panel overflow-hidden">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : results.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No exposures found matching your search criteria
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Identifier</th>
                      <th>Type</th>
                      <th>Password</th>
                      <th>Source</th>
                      <th>Breach Date</th>
                      <th>Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result) => (
                      <tr key={result.id} className="cursor-pointer">
                        <td className="mono-text text-primary">
                          {result.id.slice(0, 8)}
                        </td>
                        <td className="mono-text">{result.identifier_masked}</td>
                        <td className="text-muted-foreground">
                          {dataTypeLabels[result.identifier_type] || result.identifier_type}
                        </td>
                        <td>
                          {result.has_password_hash ? (
                            <span className="text-xs px-2 py-1 rounded bg-destructive/20 text-destructive">
                              {result.hash_type || "Hash"} detected
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">None</span>
                          )}
                        </td>
                        <td>{result.breach_source?.name || "Unknown"}</td>
                        <td className="text-muted-foreground">
                          {result.breach_date 
                            ? format(new Date(result.breach_date), "yyyy-MM-dd")
                            : "N/A"
                          }
                        </td>
                        <td>
                          <span className={cn("risk-badge", riskStyles[result.risk_level])}>
                            {result.risk_level}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
