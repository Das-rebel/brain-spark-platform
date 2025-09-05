// Brain Spark Bookmarks Migration Edge Function
// Deploy to: https://srjirjaldpdvsafsuyes.supabase.co

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

interface MigrationResult {
  success: boolean
  processed: number
  failed: number
  errors: string[]
  duration: number
}

interface SourceBookmark {
  id: string
  title?: string
  url?: string
  description?: string
  created_at?: string
  user_id?: string
}

interface TransformedBookmark {
  user_id: string
  title: string
  url: string
  description?: string
  platform: string
  tags: string[]
  created_at: string
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const startTime = Date.now()

    // Initialize Supabase clients
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Source project credentials (should be in environment variables)
    const sourceUrl = Deno.env.get('SOURCE_SUPABASE_URL')!
    const sourceKey = Deno.env.get('SOURCE_SUPABASE_KEY')!
    const sourceSupabase = createClient(sourceUrl, sourceKey)

    // Get target user ID
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', 'letsadup@gmail.com')
      .single()

    if (userError || !userData) {
      throw new Error('Target user not found: letsadup@gmail.com')
    }

    const targetUserId = userData.id
    console.log('Target user ID:', targetUserId)

    // Fetch source bookmarks
    const { data: sourceBookmarks, error: fetchError } = await sourceSupabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: true })

    if (fetchError) {
      throw new Error(`Failed to fetch source bookmarks: ${fetchError.message}`)
    }

    console.log(`Found ${sourceBookmarks?.length || 0} source bookmarks`)

    if (!sourceBookmarks || sourceBookmarks.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          processed: 0,
          failed: 0,
          errors: [],
          duration: Date.now() - startTime,
          message: 'No bookmarks to migrate'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Transform and migrate bookmarks
    const results: MigrationResult = {
      success: true,
      processed: 0,
      failed: 0,
      errors: [],
      duration: 0
    }

    const batchSize = 100
    const batches = []

    // Split into batches
    for (let i = 0; i < sourceBookmarks.length; i += batchSize) {
      batches.push(sourceBookmarks.slice(i, i + batchSize))
    }

    console.log(`Processing ${batches.length} batches of ${batchSize} bookmarks each`)

    for (const batch of batches) {
      const transformedBatch = batch.map(transformBookmark(targetUserId)).filter(Boolean)

      if (transformedBatch.length === 0) {
        console.log('Skipping empty batch')
        continue
      }

      try {
        const { data, error } = await supabase
          .from('bookmarks')
          .insert(transformedBatch)
          .select()

        if (error) {
          console.error('Batch insert error:', error)
          results.failed += batch.length
          results.errors.push(`Batch insert failed: ${error.message}`)
        } else {
          results.processed += transformedBatch.length
          console.log(`Successfully processed batch of ${transformedBatch.length} bookmarks`)
        }
      } catch (batchError) {
        console.error('Batch processing error:', batchError)
        results.failed += batch.length
        results.errors.push(`Batch processing failed: ${batchError.message}`)
      }
    }

    results.duration = Date.now() - startTime

    // Log migration completion
    console.log('Migration completed:', results)

    return new Response(
      JSON.stringify(results),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Migration failed:', error)

    return new Response(
      JSON.stringify({
        success: false,
        processed: 0,
        failed: 0,
        errors: [error.message],
        duration: 0
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})

// Helper function to transform bookmark data
function transformBookmark(targetUserId: string) {
  return (sourceBookmark: SourceBookmark): TransformedBookmark | null => {
    try {
      // Clean and validate URL
      const cleanUrl = cleanUrl(sourceBookmark.url)
      if (!cleanUrl) {
        console.warn(`Invalid URL for bookmark ${sourceBookmark.id}: ${sourceBookmark.url}`)
        return null
      }

      // Detect platform
      const platform = detectPlatform(cleanUrl)

      // Generate tags
      const tags = generateTags(
        sourceBookmark.title,
        sourceBookmark.description,
        cleanUrl
      )

      return {
        user_id: targetUserId,
        title: sourceBookmark.title || 'Untitled Bookmark',
        url: cleanUrl,
        description: sourceBookmark.description || null,
        platform: platform,
        tags: tags,
        created_at: sourceBookmark.created_at || new Date().toISOString()
      }
    } catch (error) {
      console.error(`Error transforming bookmark ${sourceBookmark.id}:`, error)
      return null
    }
  }
}

// URL cleaning function
function cleanUrl(url?: string): string | null {
  if (!url || url.trim() === '') {
    return null
  }

  let cleanUrl = url.trim()

  // Ensure URL has protocol
  if (!cleanUrl.match(/^https?:\/\//)) {
    cleanUrl = 'https://' + cleanUrl
  }

  // Basic URL validation
  if (cleanUrl.match(/^https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)) {
    return cleanUrl
  }

  return null
}

// Platform detection function
function detectPlatform(url: string): string {
  const lowerUrl = url.toLowerCase()

  if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com') || lowerUrl.includes('t.co')) {
    return 'twitter'
  } else if (lowerUrl.includes('github.com')) {
    return 'github'
  } else if (lowerUrl.includes('linkedin.com') || lowerUrl.includes('lnkd.in')) {
    return 'linkedin'
  } else if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
    return 'youtube'
  } else if (lowerUrl.includes('medium.com')) {
    return 'medium'
  } else if (lowerUrl.includes('dev.to')) {
    return 'devto'
  } else if (lowerUrl.includes('stackoverflow.com')) {
    return 'stackoverflow'
  } else if (lowerUrl.includes('reddit.com')) {
    return 'reddit'
  } else if (lowerUrl.includes('news.ycombinator.com')) {
    return 'hackernews'
  } else if (lowerUrl.includes('arxiv.org')) {
    return 'arxiv'
  } else if (lowerUrl.includes('wikipedia.org')) {
    return 'wikipedia'
  }

  return 'website'
}

// Tag generation function
function generateTags(title?: string, description?: string, url?: string): string[] {
  const tags: string[] = []
  const content = `${title || ''} ${description || ''}`.toLowerCase()

  // Keyword-based tagging
  if (content.includes('machine learning') || content.includes('ml')) {
    tags.push('machine-learning')
  }

  if (content.includes('artificial intelligence') || content.includes('ai')) {
    tags.push('ai')
  }

  if (content.includes('programming') || content.includes('code') || content.includes('developer')) {
    tags.push('programming')
  }

  if (content.includes('tutorial') || content.includes('guide')) {
    tags.push('tutorial')
  }

  if (content.includes('research') || content.includes('paper')) {
    tags.push('research')
  }

  if (content.includes('news') || content.includes('update')) {
    tags.push('news')
  }

  // Add platform as tag
  if (url) {
    const platform = detectPlatform(url)
    if (platform !== 'website') {
      tags.push(platform)
    }
  }

  return [...new Set(tags)] // Remove duplicates
}
