// Authentication API Edge Function
// Handles server-side authentication operations

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import { withAuth } from '../_shared/auth.ts'
import { withRateLimit } from '../_shared/rate-limit.ts'

Deno.serve(async (req) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  const url = new URL(req.url)
  const pathParts = url.pathname.split('/')
  const endpoint = pathParts[pathParts.length - 1]

  try {
    switch (req.method) {
      case 'GET':
        return await handleAuthGet(req, endpoint)
      case 'POST':
        return await handleAuthPost(req, endpoint)
      case 'PUT':
        return await handleAuthPut(req, endpoint)
      case 'DELETE':
        return await handleAuthDelete(req, endpoint)
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  } catch (error) {
    console.error('Auth API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleAuthGet(request: Request, endpoint: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      switch (endpoint) {
        case 'profile':
          return await getUserProfile(supabase, userId)
        case 'session':
          return await getSessionInfo(supabase, userId, user)
        case 'security':
          return await getSecuritySettings(supabase, userId)
        default:
          return new Response(
            JSON.stringify({ error: 'Unknown endpoint' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
      }
    })
  })
}

async function handleAuthPost(request: Request, endpoint: string): Promise<Response> {
  return await withRateLimit(request, async (req) => {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    switch (endpoint) {
      case 'register':
        return await handleUserRegistration(supabase, req)
      case 'verify-email':
        return await handleEmailVerification(supabase, req)
      case 'resend-verification':
        return await handleResendVerification(supabase, req)
      default:
        return new Response(
          JSON.stringify({ error: 'Unknown endpoint' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  })
}

async function handleAuthPut(request: Request, endpoint: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      switch (endpoint) {
        case 'profile':
          return await updateUserProfile(supabase, userId, req)
        case 'password':
          return await updatePassword(supabase, userId, req)
        case 'security':
          return await updateSecuritySettings(supabase, userId, req)
        default:
          return new Response(
            JSON.stringify({ error: 'Unknown endpoint' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
      }
    })
  })
}

async function handleAuthDelete(request: Request, endpoint: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      switch (endpoint) {
        case 'account':
          return await deleteUserAccount(supabase, userId, req)
        default:
          return new Response(
            JSON.stringify({ error: 'Unknown endpoint' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
      }
    })
  })
}

// Helper functions

async function getUserProfile(supabase: any, userId: string): Promise<Response> {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch user profile' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ user }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching user profile:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch user profile' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function getSessionInfo(supabase: any, userId: string, user: any): Promise<Response> {
  try {
    // Get current session info
    const sessionInfo = {
      userId: userId,
      email: user.email,
      lastSignIn: user.last_sign_in_at,
      emailConfirmed: user.email_confirmed_at !== null,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }

    return new Response(
      JSON.stringify({ session: sessionInfo }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching session info:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch session info' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function getSecuritySettings(supabase: any, userId: string): Promise<Response> {
  try {
    // Get user's security settings
    const { data: settings, error } = await supabase
      .from('user_security_settings')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') { // Not found is ok
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch security settings' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const securitySettings = settings || {
      two_factor_enabled: false,
      biometric_enabled: false,
      session_timeout: 24 * 60 * 60, // 24 hours
      login_notifications: true,
      suspicious_activity_alerts: true
    }

    return new Response(
      JSON.stringify({ security: securitySettings }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching security settings:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch security settings' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function handleUserRegistration(supabase: any, request: Request): Promise<Response> {
  try {
    const { email, password, name, preferences } = await request.json()

    // Validate input
    if (!email || !password || !name) {
      return new Response(
        JSON.stringify({ error: 'Email, password, and name are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate password strength
    if (password.length < 8) {
      return new Response(
        JSON.stringify({ error: 'Password must be at least 8 characters long' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create user account
    const { data: user, error } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: {
        name: name,
        preferences: preferences || {}
      }
    })

    if (error) {
      console.error('User creation error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to create user account' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create user record in database
    const { error: dbError } = await supabase
      .from('users')
      .insert({
        id: user.user.id,
        email: user.user.email,
        name: name,
        preferences: preferences || {}
      })

    if (dbError) {
      console.error('Database error:', dbError)
      // Clean up auth user if database insert failed
      await supabase.auth.admin.deleteUser(user.user.id)
      return new Response(
        JSON.stringify({ error: 'Failed to create user profile' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({
        message: 'User account created successfully',
        user: {
          id: user.user.id,
          email: user.user.email,
          name: name
        }
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Registration error:', error)
    return new Response(
      JSON.stringify({ error: 'Registration failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function handleEmailVerification(supabase: any, request: Request): Promise<Response> {
  try {
    const { token } = await request.json()

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Verification token is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: 'email'
    })

    if (error) {
      console.error('Verification error:', error)
      return new Response(
        JSON.stringify({ error: 'Email verification failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ message: 'Email verified successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Email verification error:', error)
    return new Response(
      JSON.stringify({ error: 'Email verification failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function handleResendVerification(supabase: any, request: Request): Promise<Response> {
  try {
    const { email } = await request.json()

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email
    })

    if (error) {
      console.error('Resend verification error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to resend verification email' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ message: 'Verification email sent successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Resend verification error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to resend verification email' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function updateUserProfile(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    const updates = await request.json()

    const { data, error } = await supabase
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to update user profile' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ user: data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Profile update error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to update user profile' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function updatePassword(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    const { newPassword } = await request.json()

    if (!newPassword || newPassword.length < 8) {
      return new Response(
        JSON.stringify({ error: 'Password must be at least 8 characters long' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password: newPassword
    })

    if (error) {
      console.error('Password update error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to update password' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ message: 'Password updated successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Password update error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to update password' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function updateSecuritySettings(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    const settings = await request.json()

    const { data, error } = await supabase
      .from('user_security_settings')
      .upsert({
        user_id: userId,
        ...settings,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to update security settings' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ security: data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Security settings update error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to update security settings' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function deleteUserAccount(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    const { confirmation } = await request.json()

    if (confirmation !== 'DELETE_MY_ACCOUNT') {
      return new Response(
        JSON.stringify({ error: 'Invalid confirmation text' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Delete user from database (cascade will handle related data)
    const { error: dbError } = await supabase
      .from('users')
      .delete()
      .eq('id', userId)

    if (dbError) {
      console.error('Database deletion error:', dbError)
      return new Response(
        JSON.stringify({ error: 'Failed to delete user account' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Delete user from auth
    const { error: authError } = await supabase.auth.admin.deleteUser(userId)

    if (authError) {
      console.error('Auth deletion error:', authError)
      // Note: User data is already deleted, this is just cleanup
    }

    return new Response(
      JSON.stringify({ message: 'Account deleted successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Account deletion error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to delete account' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}
