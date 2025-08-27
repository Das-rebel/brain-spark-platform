import { TreeQuestService } from './TreeQuestService';

export interface ContentAnalysisResult {
  sentiment?: number;
  categories?: string[];
  keywords?: string[];
  summary?: string;
  mood?: string;
  priority?: 'low' | 'medium' | 'high';
  relatedTopics?: string[];
  focusScore?: number;
}

export interface SmartActionableSuggestion {
  actionType: 'create_learning_path' | 'organize_collection' | 'review_content' | 'explore_topic' | 'connect_ideas' | 'optimize_workflow';
  title: string;
  description: string;
  priority: number;
  reasoning: string;
  suggestedContentIds?: string[];
}

export interface LearningPathSuggestion {
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number;
  prerequisites: string[];
  outcomes: string[];
  suggestedItems: Array<{
    title: string;
    type: 'bookmark' | 'note' | 'assignment';
    orderIndex: number;
  }>;
}

/**
 * Brain Spark specific AI service powered by TreeQuest
 */
export class BrainSparkAIService {
  private treequest: TreeQuestService;

  constructor() {
    this.treequest = new TreeQuestService();
  }

  /**
   * Analyze content for personal knowledge management
   */
  async analyzePersonalContent(
    content: string,
    contentType: 'bookmark' | 'note' | 'thought' | 'idea' | 'reminder' | 'quote',
    context?: {
      userHistory?: string[];
      currentMood?: string;
      timeOfDay?: string;
    }
  ): Promise<ContentAnalysisResult> {
    const prompt = `
    Analyze this personal content for Brain Spark knowledge management:
    
    Content Type: ${contentType}
    Content: "${content}"
    
    ${context ? `
    Context:
    - User's recent topics: ${context.userHistory?.join(', ') || 'None'}
    - Current mood: ${context.currentMood || 'Unknown'}
    - Time of day: ${context.timeOfDay || 'Unknown'}
    ` : ''}
    
    Provide analysis in JSON format:
    {
      "sentiment": number between -1 and 1,
      "categories": ["category1", "category2"],
      "keywords": ["keyword1", "keyword2"],
      "summary": "brief summary",
      "mood": "detected emotional tone",
      "priority": "low|medium|high",
      "relatedTopics": ["topic1", "topic2"],
      "focusScore": number between 0 and 1 (how focused/coherent the content is)
    }
    
    For personal content, focus on:
    - Emotional context and mood
    - Learning potential and knowledge value
    - Personal growth relevance
    - Connection to user's interests
    `;

    try {
      const result = await this.treequest.executeTask({
        type: 'content_analysis',
        content: prompt,
        complexity: 'medium',
        providers: ['anthropic', 'openai', 'groq'],
        routing: 'accuracy_optimized'
      });

      const analysis = JSON.parse(result.content);
      return analysis;
    } catch (error) {
      console.error('Content analysis failed:', error);
      // Fallback analysis
      return {
        sentiment: 0,
        categories: ['general'],
        keywords: content.split(' ').slice(0, 5),
        summary: content.slice(0, 100),
        priority: 'medium'
      };
    }
  }

  /**
   * Generate smart actionable suggestions based on user patterns
   */
  async generateSmartActionables(
    userActivity: {
      recentBookmarks: Array<{ title: string; categories?: string[]; contentType: string }>;
      collections: Array<{ name: string; itemCount: number }>;
      unorganizedCount: number;
      learningPaths: Array<{ title: string; progress: number }>;
      readingPatterns: string[];
    }
  ): Promise<SmartActionableSuggestion[]> {
    const prompt = `
    Generate smart actionable suggestions for Brain Spark user based on their activity:
    
    Recent Activity:
    - Recent bookmarks: ${JSON.stringify(userActivity.recentBookmarks)}
    - Collections: ${JSON.stringify(userActivity.collections)}
    - Unorganized items: ${userActivity.unorganizedCount}
    - Learning paths: ${JSON.stringify(userActivity.learningPaths)}
    - Reading patterns: ${userActivity.readingPatterns.join(', ')}
    
    Generate 3-5 personalized actionable suggestions that would help them:
    1. Better organize their knowledge
    2. Create meaningful learning paths
    3. Optimize their workflow
    4. Discover new connections
    5. Address knowledge gaps
    
    Return as JSON array:
    [
      {
        "actionType": "create_learning_path|organize_collection|review_content|explore_topic|connect_ideas|optimize_workflow",
        "title": "Action title",
        "description": "What this action does and why it's helpful",
        "priority": number between 0 and 1,
        "reasoning": "Why this suggestion was made",
        "suggestedContentIds": ["optional", "content", "ids"]
      }
    ]
    
    Focus on actionable, specific suggestions that provide real value.
    `;

    try {
      const result = await this.treequest.executeTask({
        type: 'smart_suggestions',
        content: prompt,
        complexity: 'medium',
        providers: ['anthropic', 'openai'],
        routing: 'accuracy_optimized'
      });

      const suggestions = JSON.parse(result.content);
      return suggestions;
    } catch (error) {
      console.error('Smart actionables generation failed:', error);
      return [];
    }
  }

  /**
   * Create AI-powered learning path from content
   */
  async createLearningPath(
    topic: string,
    availableContent: Array<{
      id: string;
      title: string;
      description?: string;
      contentType: string;
      categories?: string[];
      difficulty?: string;
    }>,
    userLevel: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'
  ): Promise<LearningPathSuggestion> {
    const prompt = `
    Create a structured learning path for the topic: "${topic}"
    
    User Level: ${userLevel}
    Available Content: ${JSON.stringify(availableContent)}
    
    Design a comprehensive learning path that:
    1. Progresses logically from basics to advanced concepts
    2. Uses available content effectively
    3. Includes practical assignments/exercises
    4. Provides clear learning outcomes
    
    Return as JSON:
    {
      "title": "Learning path title",
      "description": "What this path teaches",
      "difficulty": "beginner|intermediate|advanced",
      "estimatedDuration": number of hours,
      "prerequisites": ["prerequisite1", "prerequisite2"],
      "outcomes": ["outcome1", "outcome2"],
      "suggestedItems": [
        {
          "title": "Item title",
          "type": "bookmark|note|assignment",
          "orderIndex": number,
          "description": "What this item covers",
          "contentId": "optional existing content ID"
        }
      ]
    }
    `;

    try {
      const result = await this.treequest.executeTask({
        type: 'learning_path_creation',
        content: prompt,
        complexity: 'high',
        providers: ['anthropic', 'openai'],
        routing: 'accuracy_optimized'
      });

      const learningPath = JSON.parse(result.content);
      return learningPath;
    } catch (error) {
      console.error('Learning path creation failed:', error);
      // Fallback learning path
      return {
        title: `Learn ${topic}`,
        description: `A structured approach to learning ${topic}`,
        difficulty: userLevel,
        estimatedDuration: 10,
        prerequisites: [],
        outcomes: [`Understand ${topic} fundamentals`],
        suggestedItems: availableContent.map((item, index) => ({
          title: item.title,
          type: 'bookmark',
          orderIndex: index + 1
        }))
      };
    }
  }

  /**
   * Find semantic relationships between content pieces
   */
  async findContentRelationships(
    sourceContent: { id: string; title: string; content: string; categories?: string[] },
    candidateContent: Array<{ id: string; title: string; content: string; categories?: string[] }>
  ): Promise<Array<{
    targetId: string;
    relationshipType: 'inspired_by' | 'relates_to' | 'contradicts' | 'expands_on' | 'summarizes' | 'implements';
    strength: number;
    reasoning: string;
  }>> {
    const prompt = `
    Find semantic relationships between this source content and candidate content:
    
    Source Content:
    - Title: ${sourceContent.title}
    - Content: ${sourceContent.content}
    - Categories: ${sourceContent.categories?.join(', ') || 'None'}
    
    Candidate Content:
    ${candidateContent.map(item => `
    - ID: ${item.id}
    - Title: ${item.title}
    - Content: ${item.content.slice(0, 200)}...
    - Categories: ${item.categories?.join(', ') || 'None'}
    `).join('\n')}
    
    Identify meaningful relationships and return as JSON array:
    [
      {
        "targetId": "content ID",
        "relationshipType": "inspired_by|relates_to|contradicts|expands_on|summarizes|implements",
        "strength": number between 0 and 1,
        "reasoning": "Why this relationship exists"
      }
    ]
    
    Only include relationships with strength > 0.3. Focus on meaningful connections.
    `;

    try {
      const result = await this.treequest.executeTask({
        type: 'relationship_detection',
        content: prompt,
        complexity: 'medium',
        providers: ['anthropic', 'openai'],
        routing: 'accuracy_optimized'
      });

      const relationships = JSON.parse(result.content);
      return relationships.filter((rel: any) => rel.strength > 0.3);
    } catch (error) {
      console.error('Relationship detection failed:', error);
      return [];
    }
  }

  /**
   * Enhance semantic search with AI understanding
   */
  async enhanceSearch(
    query: string,
    searchResults: Array<{ id: string; title: string; content: string; relevanceScore: number }>,
    userContext?: {
      recentActivity?: string[];
      preferences?: string[];
      currentProject?: string;
    }
  ): Promise<Array<{
    id: string;
    enhancedScore: number;
    reasoning: string;
    highlightedContent?: string;
  }>> {
    const prompt = `
    Enhance search results for query: "${query}"
    
    ${userContext ? `
    User Context:
    - Recent activity: ${userContext.recentActivity?.join(', ') || 'None'}
    - Preferences: ${userContext.preferences?.join(', ') || 'None'}
    - Current project: ${userContext.currentProject || 'None'}
    ` : ''}
    
    Search Results:
    ${searchResults.map((result, index) => `
    ${index + 1}. ID: ${result.id}
       Title: ${result.title}
       Content: ${result.content.slice(0, 300)}...
       Current Score: ${result.relevanceScore}
    `).join('\n')}
    
    Re-rank these results based on:
    1. Semantic relevance to the query
    2. User context and preferences
    3. Content quality and depth
    4. Practical value for the user
    
    Return as JSON array:
    [
      {
        "id": "content ID",
        "enhancedScore": number between 0 and 1,
        "reasoning": "Why this result is relevant",
        "highlightedContent": "Most relevant excerpt from content"
      }
    ]
    `;

    try {
      const result = await this.treequest.executeTask({
        type: 'search_enhancement',
        content: prompt,
        complexity: 'medium',
        providers: ['anthropic', 'openai'],
        routing: 'speed_optimized'
      });

      const enhancements = JSON.parse(result.content);
      return enhancements;
    } catch (error) {
      console.error('Search enhancement failed:', error);
      return searchResults.map(result => ({
        id: result.id,
        enhancedScore: result.relevanceScore,
        reasoning: 'Fallback scoring',
        highlightedContent: result.content.slice(0, 200)
      }));
    }
  }
}

// Export singleton instance
export const brainSparkAI = new BrainSparkAIService();
