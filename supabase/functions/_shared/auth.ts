// Authentication middleware for Supabase Edge Functions
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface AuthenticatedRequest extends Request {
  user?: any
  userId?: string
}

export async function authenticateRequest(request: Request): Promise<{ user: any; userId: string } | Response> {
  try {
    // Extract JWT token from Authorization header
    const authHeader = request.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid authorization header' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix

    // Create Supabase client for token verification
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Verify the JWT token and get user
    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return { user, userId: user.id }
  } catch (error) {
    console.error('Authentication error:', error)
    return new Response(
      JSON.stringify({ error: 'Authentication failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// Middleware function for authenticated routes
export async function withAuth(
  request: Request,
  handler: (request: AuthenticatedRequest, user: any, userId: string) => Promise<Response>
): Promise<Response> {
  const authResult = await authenticateRequest(request)

  if (authResult instanceof Response) {
    return authResult // Return error response
  }

  const { user, userId } = authResult

  // Create authenticated request object
  const authenticatedRequest = Object.assign(request, { user, userId })

  return handler(authenticatedRequest, user, userId)
}

// Check if user owns resource
export function ownsResource(userId: string, resourceUserId: string): boolean {
  return userId === resourceUserId
}

// Admin check function
export function isAdmin(user: any): boolean {
  return user?.user_metadata?.role === 'admin' || user?.app_metadata?.role === 'admin'
}
