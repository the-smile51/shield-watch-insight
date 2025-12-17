import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Stats API request");

    // Fetch all exposures for counting
    const { data: exposures, error: exposuresError } = await supabase
      .from("exposures")
      .select("risk_level, discovered_at");

    if (exposuresError) {
      console.error("Exposures error:", exposuresError);
      throw exposuresError;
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

    exposures?.forEach((exp: any) => {
      const level = exp.risk_level as keyof typeof riskCounts;
      if (riskCounts[level] !== undefined) {
        riskCounts[level]++;
      }
      if (exp.discovered_at && new Date(exp.discovered_at) > thirtyDaysAgo) {
        recentCount++;
      }
    });

    // Fetch breach sources count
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
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
