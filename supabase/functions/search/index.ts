import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Escape special characters for ILIKE pattern matching
function escapeIlikePattern(input: string): string {
  return input.replace(/[%_\\]/g, (char) => `\\${char}`);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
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

    console.log("Authenticated user:", user.id);

    const url = new URL(req.url);
    const rawQuery = url.searchParams.get("q") || "";
    const dataType = url.searchParams.get("type") || "all";
    const riskLevel = url.searchParams.get("risk") || "all";
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 100);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    console.log("Search API request:", { userId: user.id, query: rawQuery, dataType, riskLevel, limit, offset });

    if (!rawQuery) {
      return new Response(
        JSON.stringify({ error: "Query parameter 'q' is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sanitize and validate query
    const query = rawQuery.trim().slice(0, 200); // Limit query length
    const escapedQuery = escapeIlikePattern(query);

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
      .ilike("identifier_masked", `%${escapedQuery}%`);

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
        JSON.stringify({ error: "Failed to search exposures" }),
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
