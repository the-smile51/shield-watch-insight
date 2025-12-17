import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const query = url.searchParams.get("q") || "";
    const dataType = url.searchParams.get("type") || "all";
    const riskLevel = url.searchParams.get("risk") || "all";
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");

    console.log("Search API request:", { query, dataType, riskLevel, limit, offset });

    if (!query) {
      return new Response(
        JSON.stringify({ error: "Query parameter 'q' is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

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
      .ilike("identifier_masked", `%${query}%`);

    if (dataType !== "all") {
      queryBuilder = queryBuilder.eq("identifier_type", dataType);
    }

    if (riskLevel !== "all") {
      queryBuilder = queryBuilder.eq("risk_level", riskLevel);
    }

    const { data, error, count } = await queryBuilder
      .order("discovered_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Search error:", error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const response = {
      success: true,
      data: data || [],
      meta: {
        total: count || 0,
        limit,
        offset,
        query,
      },
    };

    console.log("Search completed:", { total: count, returned: data?.length });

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
