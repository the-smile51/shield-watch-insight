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

    console.log("Authenticated user:", user.id);

    const url = new URL(req.url);
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 100);
    const offset = parseInt(url.searchParams.get("offset") || "0");
    const riskLevel = url.searchParams.get("risk");
    const dataType = url.searchParams.get("type");

    console.log("Exposures API request:", { userId: user.id, limit, offset, riskLevel, dataType });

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
        breach_sources (id, name, verified)
      `, { count: "exact" });

    if (riskLevel) {
      queryBuilder = queryBuilder.eq("risk_level", riskLevel);
    }

    if (dataType) {
      queryBuilder = queryBuilder.eq("identifier_type", dataType);
    }

    const { data, error, count } = await queryBuilder
      .order("discovered_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Exposures error:", error);
      return new Response(
        JSON.stringify({ error: "Failed to fetch exposures" }),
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
      },
    };

    console.log("Exposures completed:", { total: count, returned: data?.length });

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
