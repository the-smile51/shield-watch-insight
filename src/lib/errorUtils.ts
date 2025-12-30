/**
 * Error handling utilities for sanitizing database errors
 * Never expose raw database errors to users - they can reveal schema details
 */

// Safe error messages that don't reveal internal structure
const SAFE_ERROR_MESSAGES: Record<string, string> = {
  // RLS/permission errors
  "new row violates row-level security": "You don't have permission to perform this action",
  "violates row-level security policy": "You don't have permission to access this data",
  "permission denied": "You don't have permission to access this resource",
  
  // Authentication errors
  "JWT expired": "Your session has expired. Please sign in again",
  "invalid JWT": "Your session is invalid. Please sign in again",
  "not authenticated": "Please sign in to continue",
  
  // Not found errors
  "no rows returned": "The requested resource was not found",
  "PGRST116": "The requested resource was not found",
  
  // Rate limiting
  "too many requests": "Too many requests. Please wait a moment and try again",
  
  // Connection errors
  "fetch failed": "Unable to connect to the server. Please check your connection",
  "network error": "Network error. Please check your connection",
};

/**
 * Converts a database error to a safe user-facing message
 * @param error - The raw error object
 * @returns A safe message that doesn't reveal internal details
 */
export function getSafeErrorMessage(error: unknown): string {
  if (!error) {
    return "An unexpected error occurred. Please try again.";
  }

  const errorString = typeof error === "string" 
    ? error.toLowerCase() 
    : (error as Error)?.message?.toLowerCase() || "";

  // Check for known error patterns
  for (const [pattern, safeMessage] of Object.entries(SAFE_ERROR_MESSAGES)) {
    if (errorString.includes(pattern.toLowerCase())) {
      return safeMessage;
    }
  }

  // Default safe message
  return "An error occurred. Please try again or contact support if the problem persists.";
}

/**
 * Logs an error securely - only in development or to secure monitoring
 * In production, this should send to a secure error tracking service
 * @param context - What operation was being performed
 * @param error - The raw error object
 */
export function logSecureError(context: string, error: unknown): void {
  // Only log details in development
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, error);
  } else {
    // In production, log minimal info
    // TODO: Send to error tracking service (e.g., Sentry)
    console.error(`[${context}] An error occurred`);
  }
}

/**
 * Validates and sanitizes search query input
 * @param query - The raw search query
 * @returns Object with validation result and sanitized query
 */
export function validateSearchQuery(query: string): { 
  isValid: boolean; 
  sanitized: string; 
  error?: string 
} {
  // Trim whitespace
  const trimmed = query.trim();
  
  // Check for empty query
  if (!trimmed) {
    return { isValid: false, sanitized: "", error: "Please enter a search term" };
  }
  
  // Check length (max 200 characters)
  if (trimmed.length > 200) {
    return { 
      isValid: false, 
      sanitized: trimmed.slice(0, 200), 
      error: "Search query is too long (max 200 characters)" 
    };
  }
  
  // Remove control characters (but allow normal unicode)
  const sanitized = trimmed.replace(/[\x00-\x1F\x7F]/g, "");
  
  // Check for suspicious patterns (SQL injection attempts)
  const suspiciousPatterns = /('|--|;|\/\*|\*\/|xp_|sp_|exec\s|union\s|select\s|drop\s|insert\s|delete\s|update\s)/i;
  if (suspiciousPatterns.test(sanitized)) {
    return { 
      isValid: false, 
      sanitized: "", 
      error: "Invalid characters in search query" 
    };
  }
  
  return { isValid: true, sanitized };
}
