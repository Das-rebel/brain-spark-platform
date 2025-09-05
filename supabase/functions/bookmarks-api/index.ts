// Bookmarks API Edge Function
// Provides CRUD operations for bookmarks with authentication and rate limiting

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import { withAuth } from '../_shared/auth.ts'
import { withRateLimit } from '../_shared/rate-limit.ts'

interface Bookmark {
  id?: string
  user_id: string
  title: string
  url: string
  description?: string
  platform?: string
  tags?: string[]
  is_favorite?: boolean
  is_read?: boolean
}

Deno.serve(async (req) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  const url = new URL(req.url)
  const pathParts = url.pathname.split('/')
  const bookmarkId = pathParts[pathParts.length - 1]

  try {
    switch (req.method) {
      case 'GET':
        return await handleGetBookmarks(req, bookmarkId === 'bookmarks-api' ? null : bookmarkId)
      case 'POST':
        return await handleCreateBookmark(req)
      case 'PUT':
        return await handleUpdateBookmark(req, bookmarkId)
      case 'DELETE':
        return await handleDeleteBookmark(req, bookmarkId)
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  } catch (error) {
    console.error('Bookmarks API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleGetBookmarks(request: Request, bookmarkId: string | null): Promise<Response> {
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
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      // Apply filters
      if (searchParams.has('platform')) {
        query = query.eq('platform', searchParams.get('platform'))
      }

      if (searchParams.has('is_favorite')) {
        query = query.eq('is_favorite', searchParams.get('is_favorite') === 'true')
      }

      if (searchParams.has('is_read')) {
        query = query.eq('is_read', searchParams.get('is_read') === 'true')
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

      const { data: bookmarks, error, count } = await query

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch bookmarks' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({
          bookmarks: bookmarks || [],
          pagination: {
            page,
            limit,
            total: count || 0,
            hasMore: (bookmarks?.length || 0) === limit
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

async function handleCreateBookmark(request: Request): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const bookmarkData: Partial<Bookmark> = await req.json()

        // Validate required fields
        if (!bookmarkData.title || !bookmarkData.url) {
          return new Response(
            JSON.stringify({ error: 'Title and URL are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Clean and validate URL
        const cleanUrl = bookmarkData.url.trim()
        if (!isValidUrl(cleanUrl)) {
          return new Response(
            JSON.stringify({ error: 'Invalid URL format' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Detect platform if not provided
        const platform = bookmarkData.platform || detectPlatform(cleanUrl)

        // Generate tags if not provided
        const tags = bookmarkData.tags || generateTags(
          bookmarkData.title,
          bookmarkData.description,
          cleanUrl
        )

        const bookmark: Bookmark = {
          user_id: userId,
          title: bookmarkData.title.trim(),
          url: cleanUrl,
          description: bookmarkData.description?.trim(),
          platform,
          tags,
          is_favorite: bookmarkData.is_favorite || false,
          is_read: bookmarkData.is_read || false
        }

        const { data, error } = await supabase
          .from('bookmarks')
          .insert(bookmark)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to create bookmark' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ bookmark: data }),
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

async function handleUpdateBookmark(request: Request, bookmarkId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const updates: Partial<Bookmark> = await req.json()

        // Validate bookmark ownership
        const { data: existingBookmark, error: fetchError } = await supabase
          .from('bookmarks')
          .select('user_id')
          .eq('id', bookmarkId)
          .single()

        if (fetchError || !existingBookmark) {
          return new Response(
            JSON.stringify({ error: 'Bookmark not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (existingBookmark.user_id !== userId) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Clean URL if provided
        if (updates.url) {
          updates.url = updates.url.trim()
          if (!isValidUrl(updates.url)) {
            return new Response(
              JSON.stringify({ error: 'Invalid URL format' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }
          updates.platform = updates.platform || detectPlatform(updates.url)
        }

        // Update tags if title or description changed
        if (updates.title || updates.description) {
          const currentBookmark = await supabase
            .from('bookmarks')
            .select('title, description, url')
            .eq('id', bookmarkId)
            .single()

          if (currentBookmark.data) {
            updates.tags = updates.tags || generateTags(
              updates.title || currentBookmark.data.title,
              updates.description || currentBookmark.data.description,
              updates.url || currentBookmark.data.url
            )
          }
        }

        const { data, error } = await supabase
          .from('bookmarks')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', bookmarkId)
          .eq('user_id', userId)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to update bookmark' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ bookmark: data }),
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

async function handleDeleteBookmark(request: Request, bookmarkId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Validate bookmark ownership and delete
      const { data, error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('id', bookmarkId)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to delete bookmark' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (!data) {
        return new Response(
          JSON.stringify({ error: 'Bookmark not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ message: 'Bookmark deleted successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

// Helper functions
function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

function detectPlatform(url: string): string {
  const lowerUrl = url.toLowerCase()

  if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) {
    return 'twitter'
  } else if (lowerUrl.includes('github.com')) {
    return 'github'
  } else if (lowerUrl.includes('linkedin.com')) {
    return 'linkedin'
  } else if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
    return 'youtube'
  } else if (lowerUrl.includes('medium.com')) {
    return 'medium'
  } else if (lowerUrl.includes('dev.to')) {
    return 'devto'
  }

  return 'website'
}

function generateTags(title?: string, description?: string, url?: string): string[] {
  const tags: string[] = []
  const content = `${title || ''} ${description || ''}`.toLowerCase()

  if (content.includes('machine learning') || content.includes('ml')) {
    tags.push('machine-learning')
  }

  if (content.includes('artificial intelligence') || content.includes('ai')) {
    tags.push('ai')
  }

  if (content.includes('programming') || content.includes('code')) {
    tags.push('programming')
  }

  if (content.includes('tutorial') || content.includes('guide')) {
    tags.push('tutorial')
  }

  if (content.includes('research') || content.includes('paper')) {
    tags.push('research')
  }

  if (url) {
    const platform = detectPlatform(url)
    if (platform !== 'website') {
      tags.push(platform)
    }
  }

  return [...new Set(tags)]
}