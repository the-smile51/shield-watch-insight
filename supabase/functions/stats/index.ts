import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

// CORS configuration - restrict to allowed origins
function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  
  // Allowed origins
  const allowedOrigins = [
    Deno.env.get("SUPABASE_URL") || "",
    "https://lovable.dev",
    "https://gptengineer.app",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8080",
  ];
  
  // Check if origin is allowed (including subdomains)
  const isAllowed = allowedOrigins.some(allowed => {
    if (origin === allowed) return true;
    if (allowed === "https://lovable.dev" && origin.endsWith(".lovable.dev")) return true;
    if (allowed === "https://gptengineer.app" && origin.endsWith(".gptengineer.app")) return true;
    return false;
  });
  
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : "",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Get and validate authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("Missing authorization header");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create client with user's token so RLS applies
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    });

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error("Authentication failed:", authError?.message);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Stats API request for user:", user.id);

    // Fetch all exposures for counting (RLS will filter based on user's role)
    const { data: exposures, error: exposuresError } = await supabase
      .from("exposures")
      .select("risk_level, discovered_at");

    if (exposuresError) {
      console.error("Exposures error:", exposuresError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch statistics" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Count by risk level
    const riskCounts = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    let recentCount = 0;

    exposures?.forEach((exp: { risk_level: string; discovered_at: string | null }) => {
      const level = exp.risk_level as keyof typeof riskCounts;
      if (riskCounts[level] !== undefined) {
        riskCounts[level]++;
      }
      if (exp.discovered_at && new Date(exp.discovered_at) > thirtyDaysAgo) {
        recentCount++;
      }
    });

    // Fetch breach sources count (RLS will filter based on user's role)
    const { count: sourcesCount } = await supabase
      .from("breach_sources")
      .select("*", { count: "exact", head: true });

    const response = {
      success: true,
      data: {
        total_exposures: exposures?.length || 0,
        risk_distribution: {
          critical: riskCounts.critical,
          high: riskCounts.high,
          medium: riskCounts.medium,
          low: riskCounts.low,
        },
        recent_exposures_30d: recentCount,
        breach_sources: sourcesCount || 0,
        risk_score: calculateRiskScore(riskCounts),
      },
    };

    console.log("Stats completed:", response.data);

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("API error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }
});

function calculateRiskScore(counts: { critical: number; high: number; medium: number; low: number }): number {
  const total = counts.critical + counts.high + counts.medium + counts.low;
  if (total === 0) return 0;
  
  const weightedSum = 
    counts.critical * 100 +
    counts.high * 75 +
    counts.medium * 50 +
    counts.low * 25;
    
  return Math.round(weightedSum / total);
}
