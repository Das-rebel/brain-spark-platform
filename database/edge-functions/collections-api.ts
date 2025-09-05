// Collections API Edge Function
// Provides CRUD operations for bookmark collections

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import { withAuth } from '../_shared/auth.ts'
import { withRateLimit } from '../_shared/rate-limit.ts'

interface Collection {
  id?: string
  user_id: string
  title: string
  description?: string
  color?: string
  icon?: string
  is_smart?: boolean
  rules?: any
  is_public?: boolean
}

Deno.serve(async (req) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  const url = new URL(req.url)
  const pathParts = url.pathname.split('/')
  const collectionId = pathParts[pathParts.length - 1]

  try {
    switch (req.method) {
      case 'GET':
        return await handleGetCollections(req, collectionId === 'collections-api' ? null : collectionId)
      case 'POST':
        return await handleCreateCollection(req)
      case 'PUT':
        return await handleUpdateCollection(req, collectionId)
      case 'DELETE':
        return await handleDeleteCollection(req, collectionId)
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
  } catch (error) {
    console.error('Collections API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleGetCollections(request: Request, collectionId: string | null): Promise<Response> {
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
        .from('collections')
        .select(`
          *,
          bookmark_count,
          bookmarks:bookmark_collections(bookmarks(title, url, platform))
        `)
        .or(`user_id.eq.${userId},is_public.eq.true`)
        .order('created_at', { ascending: false })

      // Apply filters
      if (searchParams.has('is_smart')) {
        query = query.eq('is_smart', searchParams.get('is_smart') === 'true')
      }

      if (searchParams.has('is_public')) {
        query = query.eq('is_public', searchParams.get('is_public') === 'true')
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

      const { data: collections, error, count } = await query

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch collections' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({
          collections: collections || [],
          pagination: {
            page,
            limit,
            total: count || 0,
            hasMore: (collections?.length || 0) === limit
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

async function handleCreateCollection(request: Request): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const collectionData: Partial<Collection> = await req.json()

        // Validate required fields
        if (!collectionData.title) {
          return new Response(
            JSON.stringify({ error: 'Title is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate smart collection rules if is_smart is true
        if (collectionData.is_smart && (!collectionData.rules || Object.keys(collectionData.rules).length === 0)) {
          return new Response(
            JSON.stringify({ error: 'Smart collections must have rules defined' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const collection: Collection = {
          user_id: userId,
          title: collectionData.title.trim(),
          description: collectionData.description?.trim(),
          color: collectionData.color || '#3B82F6',
          icon: collectionData.icon || 'folder',
          is_smart: collectionData.is_smart || false,
          rules: collectionData.rules || {},
          is_public: collectionData.is_public || false
        }

        const { data, error } = await supabase
          .from('collections')
          .insert(collection)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to create collection' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ collection: data }),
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

async function handleUpdateCollection(request: Request, collectionId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      try {
        const updates: Partial<Collection> = await req.json()

        // Validate collection ownership
        const { data: existingCollection, error: fetchError } = await supabase
          .from('collections')
          .select('user_id, is_smart, rules')
          .eq('id', collectionId)
          .single()

        if (fetchError || !existingCollection) {
          return new Response(
            JSON.stringify({ error: 'Collection not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        if (existingCollection.user_id !== userId) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        // Validate smart collection rules if changing to smart
        if (updates.is_smart && (!updates.rules && !existingCollection.rules)) {
          return new Response(
            JSON.stringify({ error: 'Smart collections must have rules defined' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const { data, error } = await supabase
          .from('collections')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', collectionId)
          .eq('user_id', userId)
          .select()
          .single()

        if (error) {
          console.error('Database error:', error)
          return new Response(
            JSON.stringify({ error: 'Failed to update collection' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({ collection: data }),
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

async function handleDeleteCollection(request: Request, collectionId: string): Promise<Response> {
  return await withAuth(request, async (req, user, userId) => {
    return await withRateLimit(req, async (req) => {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Validate ownership and delete (cascade will handle bookmark relationships)
      const { data, error } = await supabase
        .from('collections')
        .delete()
        .eq('id', collectionId)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) {
        console.error('Database error:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to delete collection' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (!data) {
        return new Response(
          JSON.stringify({ error: 'Collection not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ message: 'Collection deleted successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    })
  })
}

// Helper function to add bookmark to collection
export async function addBookmarkToCollection(
  supabase: any,
  bookmarkId: string,
  collectionId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate ownership of both bookmark and collection
    const { data: validations, error: validationError } = await supabase
      .from('bookmarks')
      .select(`
        id,
        user_id,
        collections!bookmark_collections!inner(
          id,
          user_id
        )
      `)
      .eq('id', bookmarkId)
      .eq('collections.id', collectionId)
      .single()

    if (validationError) {
      return { success: false, error: 'Bookmark or collection not found' }
    }

    if (validations.user_id !== userId || validations.collections.user_id !== userId) {
      return { success: false, error: 'Unauthorized' }
    }

    // Check if relationship already exists
    const { data: existing, error: existingError } = await supabase
      .from('bookmark_collections')
      .select('id')
      .eq('bookmark_id', bookmarkId)
      .eq('collection_id', collectionId)
      .single()

    if (existing) {
      return { success: false, error: 'Bookmark already in collection' }
    }

    // Add relationship
    const { error: insertError } = await supabase
      .from('bookmark_collections')
      .insert({
        bookmark_id: bookmarkId,
        collection_id: collectionId
      })

    if (insertError) {
      return { success: false, error: 'Failed to add bookmark to collection' }
    }

    return { success: true }
  } catch (error) {
    console.error('Error adding bookmark to collection:', error)
    return { success: false, error: 'Internal server error' }
  }
}

// Helper function to remove bookmark from collection
export async function removeBookmarkFromCollection(
  supabase: any,
  bookmarkId: string,
  collectionId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate ownership through join
    const { data: validations, error: validationError } = await supabase
      .from('bookmark_collections')
      .select(`
        bookmarks!inner(user_id),
        collections!inner(user_id)
      `)
      .eq('bookmark_id', bookmarkId)
      .eq('collection_id', collectionId)
      .single()

    if (validationError) {
      return { success: false, error: 'Bookmark-collection relationship not found' }
    }

    if (validations.bookmarks.user_id !== userId || validations.collections.user_id !== userId) {
      return { success: false, error: 'Unauthorized' }
    }

    // Remove relationship
    const { error: deleteError } = await supabase
      .from('bookmark_collections')
      .delete()
      .eq('bookmark_id', bookmarkId)
      .eq('collection_id', collectionId)

    if (deleteError) {
      return { success: false, error: 'Failed to remove bookmark from collection' }
    }

    return { success: true }
  } catch (error) {
    console.error('Error removing bookmark from collection:', error)
    return { success: false, error: 'Internal server error' }
  }
}
