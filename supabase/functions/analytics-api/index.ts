// Analytics API Edge Function
// Provides analytics and reporting endpoints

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
        return await handleAnalyticsRequest(req, endpoint)
      case 'POST':
        return await handleAnalyticsEvent(req)
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  } catch (error) {
    console.error('Analytics API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleAnalyticsRequest(request: Request, endpoint: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      switch (endpoint) {
        case 'stats':
          return await getUserStats(supabase, userId)
        case 'bookmarks-analytics':
          return await getBookmarksAnalytics(supabase, userId, req)
        case 'learning-analytics':
          return await getLearningAnalytics(supabase, userId, req)
        case 'activity-feed':
          return await getActivityFeed(supabase, userId, req)
        default:
          return new Response(
            JSON.stringify({ error: 'Unknown analytics endpoint' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
      }
    })
  })
}

async function getUserStats(supabase: any, userId: string): Promise<Response> {
  try {
    // Get comprehensive user statistics
    const [
      { count: totalBookmarks },
      { count: readBookmarks },
      { count: favoriteBookmarks },
      { count: totalActionables },
      { count: completedActionables },
      { count: totalLearningPaths },
      { count: completedMilestones }
    ] = await Promise.all([
      supabase.from('bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', userId),
      supabase.from('bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('is_read', true),
      supabase.from('bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('is_favorite', true),
      supabase.from('actionables').select('*', { count: 'exact', head: true }).eq('user_id', userId),
      supabase.from('actionables').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'completed'),
      supabase.from('learning_paths').select('*', { count: 'exact', head: true }).eq('user_id', userId),
      supabase.from('learning_path_milestones').select('*', { count: 'exact', head: true })
        .eq('learning_paths.user_id', userId)
        .eq('is_completed', true)
    ])

    // Calculate derived metrics
    const readPercentage = totalBookmarks > 0 ? Math.round((readBookmarks / totalBookmarks) * 100) : 0
    const completionRate = totalActionables > 0 ? Math.round((completedActionables / totalActionables) * 100) : 0

    const stats = {
      bookmarks: {
        total: totalBookmarks,
        read: readBookmarks,
        favorites: favoriteBookmarks,
        readPercentage
      },
      actionables: {
        total: totalActionables,
        completed: completedActionables,
        completionRate
      },
      learning: {
        totalPaths: totalLearningPaths,
        completedMilestones
      },
      calculatedAt: new Date().toISOString()
    }

    return new Response(
      JSON.stringify(stats),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching user stats:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch user statistics' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function getBookmarksAnalytics(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const timeframe = url.searchParams.get('timeframe') || '30d'

    // Calculate date range
    const now = new Date()
    const startDate = new Date()

    switch (timeframe) {
      case '7d':
        startDate.setDate(now.getDate() - 7)
        break
      case '30d':
        startDate.setDate(now.getDate() - 30)
        break
      case '90d':
        startDate.setDate(now.getDate() - 90)
        break
      default:
        startDate.setDate(now.getDate() - 30)
    }

    // Get bookmarks by platform
    const { data: platformData, error: platformError } = await supabase
      .from('bookmarks')
      .select('platform, created_at')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false })

    if (platformError) throw platformError

    // Get bookmarks by date
    const { data: dateData, error: dateError } = await supabase
      .from('bookmarks')
      .select('created_at')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true })

    if (dateError) throw dateError

    // Process platform analytics
    const platformStats = platformData.reduce((acc: any, bookmark: any) => {
      const platform = bookmark.platform || 'unknown'
      acc[platform] = (acc[platform] || 0) + 1
      return acc
    }, {})

    // Process date analytics (daily counts)
    const dailyStats = dateData.reduce((acc: any, bookmark: any) => {
      const date = new Date(bookmark.created_at).toISOString().split('T')[0]
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {})

    const analytics = {
      timeframe,
      platformBreakdown: platformStats,
      dailyActivity: dailyStats,
      totalInPeriod: platformData.length
    }

    return new Response(
      JSON.stringify(analytics),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching bookmarks analytics:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch bookmarks analytics' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function getLearningAnalytics(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    // Get learning path completion stats
    const { data: pathsData, error: pathsError } = await supabase
      .from('learning_paths')
      .select(`
        id,
        title,
        difficulty,
        total_milestones,
        completed_milestones,
        created_at
      `)
      .eq('user_id', userId)

    if (pathsError) throw pathsError

    // Calculate completion rates by difficulty
    const difficultyStats = pathsData.reduce((acc: any, path: any) => {
      const difficulty = path.difficulty || 'unknown'
      const completionRate = path.total_milestones > 0
        ? Math.round((path.completed_milestones / path.total_milestones) * 100)
        : 0

      if (!acc[difficulty]) {
        acc[difficulty] = { total: 0, completed: 0, avgCompletion: 0 }
      }

      acc[difficulty].total++
      if (completionRate === 100) {
        acc[difficulty].completed++
      }

      // Recalculate average
      const totalPaths = acc[difficulty].total
      const currentAvg = acc[difficulty].avgCompletion
      acc[difficulty].avgCompletion = Math.round(
        ((currentAvg * (totalPaths - 1)) + completionRate) / totalPaths
      )

      return acc
    }, {})

    const analytics = {
      totalPaths: pathsData.length,
      difficultyBreakdown: difficultyStats,
      overallCompletion: pathsData.length > 0
        ? Math.round(
            (pathsData.reduce((sum, path) =>
              sum + (path.total_milestones > 0 ? path.completed_milestones / path.total_milestones : 0), 0
            ) / pathsData.length) * 100
          )
        : 0
    }

    return new Response(
      JSON.stringify(analytics),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching learning analytics:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch learning analytics' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function getActivityFeed(supabase: any, userId: string, request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '20')

    // Combine recent activities from different tables
    const [
      { data: recentBookmarks },
      { data: recentActionables },
      { data: recentMilestones }
    ] = await Promise.all([
      supabase
        .from('bookmarks')
        .select('id, title, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(Math.ceil(limit / 3)),
      supabase
        .from('actionables')
        .select('id, title, status, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(Math.ceil(limit / 3)),
      supabase
        .from('learning_path_milestones')
        .select(`
          id,
          title,
          created_at,
          learning_paths(title)
        `)
        .eq('learning_paths.user_id', userId)
        .order('created_at', { ascending: false })
        .limit(Math.ceil(limit / 3))
    ])

    // Combine and sort activities
    const activities = [
      ...recentBookmarks.map((b: any) => ({
        type: 'bookmark',
        id: b.id,
        title: b.title,
        timestamp: b.created_at,
        action: 'created'
      })),
      ...recentActionables.map((a: any) => ({
        type: 'actionable',
        id: a.id,
        title: a.title,
        timestamp: a.created_at,
        action: a.status === 'completed' ? 'completed' : 'created'
      })),
      ...recentMilestones.map((m: any) => ({
        type: 'milestone',
        id: m.id,
        title: `${m.learning_paths.title}: ${m.title}`,
        timestamp: m.created_at,
        action: 'completed'
      }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
     .slice(0, limit)

    return new Response(
      JSON.stringify({ activities }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching activity feed:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to fetch activity feed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function handleAnalyticsEvent(request: Request): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const eventData = await req.json()

        // Validate required fields
        if (!eventData.event_type) {
          return new Response(
            JSON.stringify({ error: 'Event type is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Create analytics event
        const event = {
          user_id: userId,
          event_type: eventData.event_type,
          event_data: eventData.data || {},
          created_at: new Date().toISOString()
        }

        const { data, error } = await supabase
          .from('user_analytics')
          .insert(event)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to record analytics event' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ event: data }),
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