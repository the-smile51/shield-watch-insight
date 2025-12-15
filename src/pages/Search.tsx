import { useState } from "react";
import { Search as SearchIcon, Filter, Download, Clock } from "lucide-react";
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

const mockResults = [
  {
    id: "EXP-2024-1892",
    identifier: "j***n.d**@company.com",
    hashType: "bcrypt",
    hasPassword: true,
    source: "Collection #4",
    breachDate: "2024-08-15",
    dataTypes: ["Email", "Password Hash", "Name"],
    risk: "critical",
  },
  {
    id: "EXP-2024-1891",
    identifier: "admin@e***.org",
    hashType: "SHA-256",
    hasPassword: true,
    source: "LinkedIn 2023",
    breachDate: "2023-11-20",
    dataTypes: ["Email", "Password Hash", "Job Title"],
    risk: "high",
  },
  {
    id: "EXP-2024-1890",
    identifier: "user_m***42",
    hashType: null,
    hasPassword: false,
    source: "Adobe 2019",
    breachDate: "2019-10-04",
    dataTypes: ["Username", "Email"],
    risk: "medium",
  },
];

const recentSearches = [
  "company.com",
  "@enterprise.io",
  "admin@*",
  "user_*",
];

const riskStyles = {
  critical: "risk-critical",
  high: "risk-high",
  medium: "risk-medium",
  low: "risk-low",
};

export default function Search() {
  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    if (query.trim()) {
      setHasSearched(true);
    }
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
                type="search"
                placeholder="Search by email, domain, username, or identifier..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-12 h-12 text-base bg-secondary/50 border-border/50 focus:border-primary/50"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="h-12 px-8 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Search
            </Button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border/50">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select defaultValue="all">
              <SelectTrigger className="w-40 bg-secondary/50">
                <SelectValue placeholder="Data Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="username">Username</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all">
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
            <Select defaultValue="all">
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
          {!hasSearched && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <Clock className="h-3 w-3" />
                Recent Searches
              </div>
              <div className="flex gap-2">
                {recentSearches.map((search) => (
                  <button
                    key={search}
                    onClick={() => setQuery(search)}
                    className="px-3 py-1.5 text-xs bg-secondary/50 hover:bg-secondary rounded-md transition-colors"
                  >
                    {search}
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
                Found <span className="text-foreground font-medium">3 results</span> for "{query}"
              </p>
              <Button variant="outline" size="sm">
                <Download className="h-3.5 w-3.5 mr-2" />
                Export Results
              </Button>
            </div>

            <div className="glass-panel overflow-hidden">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Identifier</th>
                    <th>Password</th>
                    <th>Source</th>
                    <th>Breach Date</th>
                    <th>Data Types</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {mockResults.map((result) => (
                    <tr key={result.id} className="cursor-pointer">
                      <td className="mono-text text-primary">{result.id}</td>
                      <td className="mono-text">{result.identifier}</td>
                      <td>
                        {result.hasPassword ? (
                          <span className="text-xs px-2 py-1 rounded bg-destructive/20 text-destructive">
                            {result.hashType} detected
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">None</span>
                        )}
                      </td>
                      <td>{result.source}</td>
                      <td className="text-muted-foreground">{result.breachDate}</td>
                      <td>
                        <div className="flex gap-1 flex-wrap">
                          {result.dataTypes.map((type) => (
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
                        <span className={cn("risk-badge", riskStyles[result.risk])}>
                          {result.risk}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
