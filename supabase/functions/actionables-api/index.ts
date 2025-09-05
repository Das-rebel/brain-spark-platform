// Actionables API Edge Function
// Provides CRUD operations for tasks/actionables with authentication and rate limiting

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import { withAuth } from '../_shared/auth.ts'
import { withRateLimit } from '../_shared/rate-limit.ts'

interface Actionable {
  id?: string
  user_id: string
  title: string
  description?: string
  priority?: string
  status?: string
  estimated_time?: number
  due_date?: string
  tags?: string[]
  parent_id?: string
}

Deno.serve(async (req) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  const url = new URL(req.url)
  const pathParts = url.pathname.split('/')
  const actionableId = pathParts[pathParts.length - 1]

  try {
    switch (req.method) {
      case 'GET':
        return await handleGetActionables(req, actionableId === 'actionables-api' ? null : actionableId)
      case 'POST':
        return await handleCreateActionable(req)
      case 'PUT':
        return await handleUpdateActionable(req, actionableId)
      case 'DELETE':
        return await handleDeleteActionable(req, actionableId)
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  } catch (error) {
    console.error('Actionables API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleGetActionables(request: Request, actionableId: string | null): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      const url = new URL(req.url)
      const searchParams = url.searchParams

      // Build query
      let query = supabase
        .from('actionables')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      // Apply filters
      if (searchParams.has('status')) {
        query = query.eq('status', searchParams.get('status'))
      }

      if (searchParams.has('priority')) {
        query = query.eq('priority', searchParams.get('priority'))
      }

      if (searchParams.has('parent_id')) {
        query = query.eq('parent_id', searchParams.get('parent_id'))
      }

      if (searchParams.has('due_before')) {
        query = query.lte('due_date', searchParams.get('due_before'))
      }

      if (searchParams.has('tags')) {
        const tags = searchParams.get('tags')!.split(',')
        query = query.overlaps('tags', tags)
      }

      // Search functionality
      if (searchParams.has('q')) {
        const searchTerm = searchParams.get('q')!
        query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      }

      // Pagination
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '20')
      const offset = (page - 1) * limit

      query = query.range(offset, offset + limit - 1)

      const { data: actionables, error, count } = await query

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch actionables' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({
          actionables: actionables || [],
          pagination: {
            page,
            limit,
            total: count || 0,
            hasMore: (actionables?.length || 0) === limit
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

async function handleCreateActionable(request: Request): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const actionableData: Partial<Actionable> = await req.json()

        // Validate required fields
        if (!actionableData.title) {
          return new Response(
            JSON.stringify({ error: 'Title is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate priority
        const validPriorities = ['low', 'medium', 'high', 'urgent']
        const priority = actionableData.priority || 'medium'
        if (!validPriorities.includes(priority)) {
          return new Response(
            JSON.stringify({ error: 'Invalid priority. Must be: low, medium, high, urgent' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate status
        const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled', 'deferred']
        const status = actionableData.status || 'pending'
        if (!validStatuses.includes(status)) {
          return new Response(
            JSON.stringify({ error: 'Invalid status. Must be: pending, in_progress, completed, cancelled, deferred' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate parent relationship if provided
        if (actionableData.parent_id) {
          const { data: parentActionable, error: parentError } = await supabase
            .from('actionables')
            .select('id, user_id')
            .eq('id', actionableData.parent_id)
            .single()

          if (parentError || !parentActionable) {
            return new Response(
              JSON.stringify({ error: 'Parent actionable not found' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }

          if (parentActionable.user_id !== userId) {
            return new Response(
              JSON.stringify({ error: 'Cannot create subtask for another user\'s actionable' }),
              { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }
        }

        const actionable: Actionable = {
          user_id: userId,
          title: actionableData.title.trim(),
          description: actionableData.description?.trim(),
          priority,
          status,
          estimated_time: actionableData.estimated_time,
          due_date: actionableData.due_date,
          tags: actionableData.tags || [],
          parent_id: actionableData.parent_id
        }

        const { data, error } = await supabase
          .from('actionables')
          .insert(actionable)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to create actionable' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ actionable: data }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      } catch (error) {
        console.error('Request parsing error:', error)
        return new Response(
          JSON.stringify({ error: 'Invalid request body' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    })
  })
}

async function handleUpdateActionable(request: Request, actionableId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const updates: Partial<Actionable> = await req.json()

        // Validate actionable ownership
        const { data: existingActionable, error: fetchError } = await supabase
          .from('actionables')
          .select('user_id, status')
          .eq('id', actionableId)
          .single()

        if (fetchError || !existingActionable) {
          return new Response(
            JSON.stringify({ error: 'Actionable not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (existingActionable.user_id !== userId) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate priority if provided
        if (updates.priority) {
          const validPriorities = ['low', 'medium', 'high', 'urgent']
          if (!validPriorities.includes(updates.priority)) {
            return new Response(
              JSON.stringify({ error: 'Invalid priority' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }
        }

        // Validate status if provided
        if (updates.status) {
          const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled', 'deferred']
          if (!validStatuses.includes(updates.status)) {
            return new Response(
              JSON.stringify({ error: 'Invalid status' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }

          // Set completed_at when status changes to completed
          if (updates.status === 'completed' && existingActionable.status !== 'completed') {
            updates.completed_at = new Date().toISOString()
          }
        }

        // Validate parent relationship if provided
        if (updates.parent_id) {
          const { data: parentActionable, error: parentError } = await supabase
            .from('actionables')
            .select('id, user_id')
            .eq('id', updates.parent_id)
            .single()

          if (parentError || !parentActionable) {
            return new Response(
              JSON.stringify({ error: 'Parent actionable not found' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }

          if (parentActionable.user_id !== userId) {
            return new Response(
              JSON.stringify({ error: 'Cannot set parent to another user\'s actionable' }),
              { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }
        }

        const { data, error } = await supabase
          .from('actionables')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', actionableId)
          .eq('user_id', userId)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to update actionable' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ actionable: data }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      } catch (error) {
        console.error('Request parsing error:', error)
        return new Response(
          JSON.stringify({ error: 'Invalid request body' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    })
  })
}

async function handleDeleteActionable(request: Request, actionableId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Start a transaction to handle cascade deletes properly
      const { data, error } = await supabase.rpc('delete_actionable_cascade', {
        actionable_id: actionableId,
        user_id: userId
      })

      if (error) {
        console.error('Database error:', error)
        // Fallback to simple delete if RPC function doesn't exist
        const { data: simpleData, error: simpleError } = await supabase
          .from('actionables')
          .delete()
          .eq('id', actionableId)
          .eq('user_id', userId)
          .select()
          .single()

        if (simpleError) {
          return new Response(
            JSON.stringify({ error: 'Failed to delete actionable' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ message: 'Actionable deleted successfully' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ message: 'Actionable and subtasks deleted successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}
