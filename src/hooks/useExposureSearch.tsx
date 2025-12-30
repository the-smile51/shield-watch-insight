import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getSafeErrorMessage, logSecureError, validateSearchQuery } from "@/lib/errorUtils";

export interface ExposureResult {
  id: string;
  identifier_masked: string;
  identifier_type: string;
  has_password_hash: boolean;
  hash_type: string | null;
  breach_date: string | null;
  risk_level: string;
  discovered_at: string | null;
  breach_source?: {
    name: string;
  };
  metadata: Record<string, any> | null;
}

export interface SearchFilters {
  dataType: string;
  riskLevel: string;
  dateRange: string;
}

export function useExposureSearch() {
  const [results, setResults] = useState<ExposureResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const { toast } = useToast();

  const search = useCallback(async (query: string, filters: SearchFilters) => {
    // Validate and sanitize input
    const validation = validateSearchQuery(query);
    if (!validation.isValid) {
      if (validation.error) {
        toast({
          title: "Invalid search",
          description: validation.error,
          variant: "destructive",
        });
      }
      return;
    }
    
    const sanitizedQuery = validation.sanitized;
    
    setIsLoading(true);
    try {
      let queryBuilder = supabase
        .from("exposures")
        .select(`
          id,
          identifier_masked,
          identifier_type,
          has_password_hash,
          hash_type,
          breach_date,
          risk_level,
          discovered_at,
          metadata,
          breach_sources (name)
        `, { count: "exact" })
        .ilike("identifier_masked", `%${sanitizedQuery}%`);

      // Apply filters
      if (filters.dataType && filters.dataType !== "all") {
        queryBuilder = queryBuilder.eq("identifier_type", filters.dataType as any);
      }

      if (filters.riskLevel && filters.riskLevel !== "all") {
        queryBuilder = queryBuilder.eq("risk_level", filters.riskLevel as any);
      }

      if (filters.dateRange && filters.dateRange !== "all") {
        const now = new Date();
        let startDate: Date;
        
        switch (filters.dateRange) {
          case "7d":
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
          case "30d":
            startDate = new Date(now.setDate(now.getDate() - 30));
            break;
          case "90d":
            startDate = new Date(now.setDate(now.getDate() - 90));
            break;
          case "1y":
            startDate = new Date(now.setFullYear(now.getFullYear() - 1));
            break;
          default:
            startDate = new Date(0);
        }
        
        queryBuilder = queryBuilder.gte("discovered_at", startDate.toISOString());
      }

      const { data, error, count } = await queryBuilder
        .order("discovered_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      const formattedResults: ExposureResult[] = (data || []).map((item: any) => ({
        id: item.id,
        identifier_masked: item.identifier_masked,
        identifier_type: item.identifier_type,
        has_password_hash: item.has_password_hash,
        hash_type: item.hash_type,
        breach_date: item.breach_date,
        risk_level: item.risk_level,
        discovered_at: item.discovered_at,
        metadata: item.metadata,
        breach_source: item.breach_sources,
      }));

      setResults(formattedResults);
      setTotalCount(count || 0);

      // Log search activity
      await supabase.from("activity_logs").insert([{
        action: "search",
        resource_type: "exposures",
        details: JSON.parse(JSON.stringify({ query, filters, results_count: count })),
      }]);

    } catch (error: unknown) {
      logSecureError("Search", error);
      toast({
        title: "Search failed",
        description: getSafeErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  return {
    results,
    isLoading,
    totalCount,
    search,
  };
}
