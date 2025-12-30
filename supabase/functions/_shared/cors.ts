/**
 * CORS configuration for Edge Functions
 * Restricts access to allowed origins only
 */

// Get allowed origins from environment or use defaults
const getAllowedOrigins = (): string[] => {
  const origins: string[] = [];
  
  // Add the Supabase project URL
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (supabaseUrl) {
    origins.push(supabaseUrl);
  }
  
  // Add Lovable preview URLs
  origins.push("https://lovable.dev");
  origins.push("https://gptengineer.app"); // Lovable preview domain
  
  // Allow localhost for development
  origins.push("http://localhost:3000");
  origins.push("http://localhost:5173");
  origins.push("http://localhost:8080");
  
  // Add custom domain from environment if set
  const customDomain = Deno.env.get("ALLOWED_ORIGIN");
  if (customDomain) {
    origins.push(customDomain);
  }
  
  return origins;
};

/**
 * Get CORS headers based on the request origin
 * Returns empty Access-Control-Allow-Origin if origin is not allowed
 */
export function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const allowedOrigins = getAllowedOrigins();
  
  // Check if origin matches any allowed origin or is a subdomain of allowed origins
  const isAllowed = allowedOrigins.some(allowed => {
    if (origin === allowed) return true;
    // Allow subdomains of lovable.dev and gptengineer.app
    if (allowed === "https://lovable.dev" && origin.endsWith(".lovable.dev")) return true;
    if (allowed === "https://gptengineer.app" && origin.endsWith(".gptengineer.app")) return true;
    return false;
  });
  
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : "",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Max-Age": "86400", // Cache preflight for 24 hours
  };
}

/**
 * Handle CORS preflight requests
 */
export function handleCorsPreFlight(req: Request): Response {
  const corsHeaders = getCorsHeaders(req);
  return new Response(null, { 
    status: 204,
    headers: corsHeaders 
  });
}
