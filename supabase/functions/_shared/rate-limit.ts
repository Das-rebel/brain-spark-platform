// Rate limiting middleware for Supabase Edge Functions
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
  keyGenerator?: (request: Request) => string // Function to generate rate limit key
}

const DEFAULT_CONFIG: RateLimitConfig = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100,
  keyGenerator: (request) => {
    // Use IP address as default key
    const forwarded = request.headers.get('x-forwarded-for')
    const ip = forwarded ? forwarded.split(',')[0] : 'unknown'
    return `ip:${ip}`
  }
}

export class RateLimiter {
  private supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  async checkRateLimit(
    request: Request,
    config: Partial<RateLimitConfig> = {}
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const finalConfig = { ...DEFAULT_CONFIG, ...config }
    const key = finalConfig.keyGenerator!(request)
    const now = Date.now()
    const windowStart = now - finalConfig.windowMs

    try {
      // Get current request count for this key
      const { data: existingRecord, error: fetchError } = await this.supabase
        .from('rate_limits_cache')
        .select('request_count, window_start')
        .eq('key', key)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Rate limit fetch error:', fetchError)
        return { allowed: true, remaining: finalConfig.maxRequests - 1, resetTime: now + finalConfig.windowMs }
      }

      let requestCount = 0
      let windowStartTime = now

      if (existingRecord) {
        // Check if we're still in the same window
        if (existingRecord.window_start >= windowStart) {
          requestCount = existingRecord.request_count
          windowStartTime = existingRecord.window_start
        }
      }

      const isAllowed = requestCount < finalConfig.maxRequests

      if (isAllowed) {
        // Update or insert rate limit record
        const { error: upsertError } = await this.supabase
          .from('rate_limits_cache')
          .upsert({
            key,
            request_count: requestCount + 1,
            window_start: windowStartTime,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'key'
          })

        if (upsertError) {
          console.error('Rate limit upsert error:', upsertError)
        }
      }

      const remaining = Math.max(0, finalConfig.maxRequests - requestCount - 1)
      const resetTime = windowStartTime + finalConfig.windowMs

      return {
        allowed: isAllowed,
        remaining,
        resetTime
      }
    } catch (error) {
      console.error('Rate limiting error:', error)
      // Allow request on error to avoid blocking legitimate users
      return { allowed: true, remaining: finalConfig.maxRequests - 1, resetTime: now + finalConfig.windowMs }
    }
  }
}

// Rate limiting cache table (run this SQL to create the table)
/*
CREATE TABLE rate_limits_cache (
  key TEXT PRIMARY KEY,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start BIGINT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add index for performance
CREATE INDEX idx_rate_limits_cache_window ON rate_limits_cache(window_start);

-- Clean up old entries periodically (you might want to set up a cron job for this)
-- DELETE FROM rate_limits_cache WHERE window_start < extract(epoch from now() - interval '1 hour') * 1000;
*/

// Middleware function for rate limiting
export async function withRateLimit(
  request: Request,
  handler: (request: Request) => Promise<Response>,
  config: Partial<RateLimitConfig> = {}
): Promise<Response> {
  const rateLimiter = new RateLimiter()
  const result = await rateLimiter.checkRateLimit(request, config)

  if (!result.allowed) {
    return new Response(
      JSON.stringify({
        error: 'Rate limit exceeded',
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Remaining': result.remaining.toString(),
          'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
          'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString()
        }
      }
    )
  }

  // Add rate limit headers to response
  const response = await handler(request)

  // Clone response to add headers
  const responseClone = new Response(response.body, response)
  responseClone.headers.set('X-RateLimit-Remaining', result.remaining.toString())
  responseClone.headers.set('X-RateLimit-Reset', new Date(result.resetTime).toISOString())

  return responseClone
}
