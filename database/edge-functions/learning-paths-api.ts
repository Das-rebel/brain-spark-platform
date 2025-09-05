// Learning Paths API Edge Function
// Provides CRUD operations for learning paths and milestones

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import { withAuth } from '../_shared/auth.ts'
import { withRateLimit } from '../_shared/rate-limit.ts'

interface LearningPath {
  id?: string
  user_id: string
  title: string
  description?: string
  difficulty?: string
  tags?: string[]
  total_milestones?: number
  completed_milestones?: number
  is_public?: boolean
}

interface Milestone {
  id?: string
  learning_path_id: string
  title: string
  description?: string
  order_index: number
  resource_url?: string
  resource_type?: string
  is_completed?: boolean
}

Deno.serve(async (req) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  const url = new URL(req.url)
  const pathParts = url.pathname.split('/')
  const resourceId = pathParts[pathParts.length - 1]
  const resourceType = pathParts[pathParts.length - 2] // 'milestones' or 'learning-paths-api'

  try {
    switch (req.method) {
      case 'GET':
        if (resourceType === 'milestones') {
          return await handleGetMilestones(req, resourceId)
        } else {
          return await handleGetLearningPaths(req, resourceId === 'learning-paths-api' ? null : resourceId)
        }
      case 'POST':
        if (resourceType === 'milestones') {
          return await handleCreateMilestone(req, resourceId)
        } else {
          return await handleCreateLearningPath(req)
        }
      case 'PUT':
        if (resourceType === 'milestones') {
          return await handleUpdateMilestone(req, resourceId)
        } else {
          return await handleUpdateLearningPath(req, resourceId)
        }
      case 'DELETE':
        if (resourceType === 'milestones') {
          return await handleDeleteMilestone(req, resourceId)
        } else {
          return await handleDeleteLearningPath(req, resourceId)
        }
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  } catch (error) {
    console.error('Learning Paths API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleGetLearningPaths(request: Request, learningPathId: string | null): Promise<Response> {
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
        .from('learning_paths')
        .select(`
          *,
          milestones:learning_path_milestones(*)
        `)
        .or(`user_id.eq.${userId},is_public.eq.true`)
        .order('created_at', { ascending: false })

      // Apply filters
      if (searchParams.has('difficulty')) {
        query = query.eq('difficulty', searchParams.get('difficulty'))
      }

      if (searchParams.has('is_public')) {
        query = query.eq('is_public', searchParams.get('is_public') === 'true')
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

      const { data: learningPaths, error, count } = await query

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch learning paths' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({
          learningPaths: learningPaths || [],
          pagination: {
            page,
            limit,
            total: count || 0,
            hasMore: (learningPaths?.length || 0) === limit
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

async function handleCreateLearningPath(request: Request): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const learningPathData: Partial<LearningPath> = await req.json()

        // Validate required fields
        if (!learningPathData.title) {
          return new Response(
            JSON.stringify({ error: 'Title is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate difficulty
        const validDifficulties = ['beginner', 'intermediate', 'advanced']
        const difficulty = learningPathData.difficulty || 'beginner'
        if (!validDifficulties.includes(difficulty)) {
          return new Response(
            JSON.stringify({ error: 'Invalid difficulty. Must be: beginner, intermediate, advanced' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const learningPath: LearningPath = {
          user_id: userId,
          title: learningPathData.title.trim(),
          description: learningPathData.description?.trim(),
          difficulty,
          tags: learningPathData.tags || [],
          total_milestones: learningPathData.total_milestones || 0,
          completed_milestones: learningPathData.completed_milestones || 0,
          is_public: learningPathData.is_public || false
        }

        const { data, error } = await supabase
          .from('learning_paths')
          .insert(learningPath)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to create learning path' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ learningPath: data }),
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

async function handleUpdateLearningPath(request: Request, learningPathId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const updates: Partial<LearningPath> = await req.json()

        // Validate learning path ownership
        const { data: existingLearningPath, error: fetchError } = await supabase
          .from('learning_paths')
          .select('user_id')
          .eq('id', learningPathId)
          .single()

        if (fetchError || !existingLearningPath) {
          return new Response(
            JSON.stringify({ error: 'Learning path not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (existingLearningPath.user_id !== userId) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate difficulty if provided
        if (updates.difficulty) {
          const validDifficulties = ['beginner', 'intermediate', 'advanced']
          if (!validDifficulties.includes(updates.difficulty)) {
            return new Response(
              JSON.stringify({ error: 'Invalid difficulty' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }
        }

        const { data, error } = await supabase
          .from('learning_paths')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', learningPathId)
          .eq('user_id', userId)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to update learning path' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ learningPath: data }),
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

async function handleDeleteLearningPath(request: Request, learningPathId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Validate ownership and delete (cascade will handle milestones)
      const { data, error } = await supabase
        .from('learning_paths')
        .delete()
        .eq('id', learningPathId)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to delete learning path' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (!data) {
        return new Response(
          JSON.stringify({ error: 'Learning path not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ message: 'Learning path deleted successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

async function handleGetMilestones(request: Request, learningPathId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Validate learning path ownership
      const { data: learningPath, error: lpError } = await supabase
        .from('learning_paths')
        .select('user_id')
        .eq('id', learningPathId)
        .single()

      if (lpError || !learningPath) {
        return new Response(
          JSON.stringify({ error: 'Learning path not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (learningPath.user_id !== userId) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const { data: milestones, error } = await supabase
        .from('learning_path_milestones')
        .select('*')
        .eq('learning_path_id', learningPathId)
        .order('order_index', { ascending: true })

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch milestones' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ milestones: milestones || [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

async function handleCreateMilestone(request: Request, learningPathId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        // Validate learning path ownership
        const { data: learningPath, error: lpError } = await supabase
          .from('learning_paths')
          .select('user_id')
          .eq('id', learningPathId)
          .single()

        if (lpError || !learningPath) {
          return new Response(
            JSON.stringify({ error: 'Learning path not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (learningPath.user_id !== userId) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const milestoneData: Partial<Milestone> = await req.json()

        // Validate required fields
        if (!milestoneData.title) {
          return new Response(
            JSON.stringify({ error: 'Title is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (milestoneData.order_index === undefined) {
          return new Response(
            JSON.stringify({ error: 'Order index is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const milestone: Milestone = {
          learning_path_id: learningPathId,
          title: milestoneData.title.trim(),
          description: milestoneData.description?.trim(),
          order_index: milestoneData.order_index,
          resource_url: milestoneData.resource_url,
          resource_type: milestoneData.resource_type || 'article',
          is_completed: milestoneData.is_completed || false
        }

        const { data, error } = await supabase
          .from('learning_path_milestones')
          .insert(milestone)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to create milestone' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ milestone: data }),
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

async function handleUpdateMilestone(request: Request, milestoneId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const updates: Partial<Milestone> = await req.json()

        // Validate milestone ownership through learning path
        const { data: milestone, error: fetchError } = await supabase
          .from('learning_path_milestones')
          .select(`
            learning_path_id,
            learning_paths!inner(user_id)
          `)
          .eq('id', milestoneId)
          .single()

        if (fetchError || !milestone) {
          return new Response(
            JSON.stringify({ error: 'Milestone not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (milestone.learning_paths.user_id !== userId) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const { data, error } = await supabase
          .from('learning_path_milestones')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', milestoneId)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to update milestone' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ milestone: data }),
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

async function handleDeleteMilestone(request: Request, milestoneId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Validate ownership and delete
      const { data, error } = await supabase
        .from('learning_path_milestones')
        .delete()
        .eq('id', milestoneId)
        .select(`
          id,
          learning_paths!inner(user_id)
        `)
        .single()

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to delete milestone' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (!data) {
        return new Response(
          JSON.stringify({ error: 'Milestone not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (data.learning_paths.user_id !== userId) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ message: 'Milestone deleted successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}