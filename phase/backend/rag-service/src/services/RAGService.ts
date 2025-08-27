import { 
  RAGQuery, 
  RAGResponse, 
  DocumentSource, 
  SearchFilters, 
  RAGQueryRequest, 
  RAGQueryResponse,
  DocumentProcessingResult,
  VectorSearchResult,
  AIGenerationResult,
  RAGMetrics,
  ErrorCodes,
  RAGError
} from '../types/RAGTypes';
import { VectorDatabaseService } from './VectorDatabaseService';
import { DocumentProcessingService } from './DocumentProcessingService';
import { AIIntegrationService } from './AIIntegrationService';
import { v4 as uuidv4 } from 'uuid';

export class RAGService {
  private vectorService: VectorDatabaseService;
  private documentService: DocumentProcessingService;
  private aiService: AIIntegrationService;
  private metrics: RAGMetrics;

  constructor(
    vectorService: VectorDatabaseService,
    documentService: DocumentProcessingService,
    aiService: AIIntegrationService
  ) {
    this.vectorService = vectorService;
    this.documentService = documentService;
    this.aiService = aiService;
    this.metrics = this.initializeMetrics();
  }

  private initializeMetrics(): RAGMetrics {
    return {
      totalQueries: 0,
      averageResponseTime: 0,
      totalTokensUsed: 0,
      totalCost: 0,
      documentsProcessed: 0,
      vectorSearchAccuracy: 0,
      userSatisfaction: 0
    };
  }

  /**
   * Process a RAG query with personalized AI response
   */
  async processRAGQuery(
    userId: string,
    request: RAGQueryRequest
  ): Promise<RAGQueryResponse> {
    const startTime = Date.now();
    const queryId = uuidv4();

    try {
      // Create RAG query record
      const ragQuery: RAGQuery = {
        id: queryId,
        userId,
        query: request.query,
        context: request.context,
        filters: request.filters,
        maxResults: request.maxResults || 10,
        includeSources: request.includeSources !== false,
        createdAt: new Date()
      };

      // Step 1: Vector search for relevant documents
      const searchResults = await this.performVectorSearch(
        request.query,
        request.filters,
        request.maxResults || 10
      );

      // Step 2: Generate AI response using retrieved context
      const aiResponse = await this.generateAIResponse(
        request.query,
        request.context,
        searchResults,
        userId
      );

      // Step 3: Create RAG response
      const ragResponse: RAGResponse = {
        id: uuidv4(),
        queryId,
        answer: aiResponse.content || 'Unable to generate response',
        sources: this.formatDocumentSources(searchResults),
        confidence: this.calculateConfidence(searchResults, aiResponse),
        processingTime: Date.now() - startTime,
        tokensUsed: aiResponse.tokensUsed || 0,
        cost: aiResponse.cost || 0,
        createdAt: new Date()
      };

      // Update metrics
      this.updateMetrics(ragResponse);

      // Emit WebSocket event
      this.emitWebSocketEvent('rag_response', {
        queryId,
        response: ragResponse
      });

      return {
        success: true,
        responseId: ragResponse.id,
        answer: ragResponse.answer,
        sources: ragResponse.sources,
        confidence: ragResponse.confidence,
        processingTime: ragResponse.processingTime
      };

    } catch (error) {
      console.error('RAG query processing failed:', error);
      
      const ragError: RAGError = {
        code: ErrorCodes.AI_GENERATION_FAILED,
        message: 'Failed to process RAG query',
        details: error,
        timestamp: new Date()
      };

      throw ragError;
    }
  }

  /**
   * Perform vector search across user's knowledge base
   */
  private async performVectorSearch(
    query: string,
    filters?: SearchFilters,
    maxResults: number = 10
  ): Promise<VectorSearchResult[]> {
    try {
      // Get query embedding
      const queryEmbedding = await this.aiService.generateEmbedding(query);
      if (!queryEmbedding.success || !queryEmbedding.vector) {
        throw new Error('Failed to generate query embedding');
      }

      // Perform vector search
      const searchResults = await this.vectorService.search(
        queryEmbedding.vector,
        filters,
        maxResults
      );

      return searchResults;
    } catch (error) {
      console.error('Vector search failed:', error);
      throw new Error('Vector search failed');
    }
  }

  /**
   * Generate AI response using retrieved context
   */
  private async generateAIResponse(
    query: string,
    context?: string,
    searchResults: VectorSearchResult[],
    userId: string
  ): Promise<AIGenerationResult> {
    try {
      // Build context from search results
      const contextText = this.buildContextFromSearchResults(searchResults);
      
      // Combine user context with search results
      const fullContext = context ? `${context}\n\n${contextText}` : contextText;

      // Generate AI response
      const response = await this.aiService.generateResponse({
        query,
        context: fullContext,
        userId,
        maxTokens: 1000,
        temperature: 0.7
      });

      return response;
    } catch (error) {
      console.error('AI response generation failed:', error);
      throw new Error('AI response generation failed');
    }
  }

  /**
   * Build context string from search results
   */
  private buildContextFromSearchResults(results: VectorSearchResult[]): string {
    if (results.length === 0) {
      return 'No relevant documents found.';
    }

    const contextParts = results.map((result, index) => {
      return `Document ${index + 1} (Relevance: ${(result.score * 100).toFixed(1)}%):\n${result.content}\n`;
    });

    return contextParts.join('\n---\n');
  }

  /**
   * Format search results as document sources
   */
  private formatDocumentSources(results: VectorSearchResult[]): DocumentSource[] {
    return results.map((result, index) => ({
      documentId: result.id,
      title: result.metadata.title || `Document ${index + 1}`,
      content: result.content,
      similarity: result.score,
      chunkIndex: result.metadata.chunkIndex || 0,
      metadata: result.metadata
    }));
  }

  /**
   * Calculate confidence score based on search results and AI response
   */
  private calculateConfidence(
    searchResults: VectorSearchResult[],
    aiResponse: AIGenerationResult
  ): number {
    if (searchResults.length === 0) {
      return 0.1; // Low confidence if no relevant documents
    }

    // Calculate average similarity score
    const avgSimilarity = searchResults.reduce((sum, result) => sum + result.score, 0) / searchResults.length;
    
    // Base confidence on similarity and AI response success
    let confidence = avgSimilarity * 0.7;
    
    if (aiResponse.success && aiResponse.content) {
      confidence += 0.3; // Bonus for successful AI generation
    }

    return Math.min(confidence, 1.0); // Cap at 1.0
  }

  /**
   * Update service metrics
   */
  private updateMetrics(response: RAGResponse): void {
    this.metrics.totalQueries++;
    this.metrics.totalTokensUsed += response.tokensUsed;
    this.metrics.totalCost += response.cost;
    
    // Update average response time
    const totalTime = this.metrics.averageResponseTime * (this.metrics.totalQueries - 1);
    this.metrics.averageResponseTime = (totalTime + response.processingTime) / this.metrics.totalQueries;
  }

  /**
   * Get service metrics
   */
  getMetrics(): RAGMetrics {
    return { ...this.metrics };
  }

  /**
   * Reset service metrics
   */
  resetMetrics(): void {
    this.metrics = this.initializeMetrics();
  }

  /**
   * Emit WebSocket event
   */
  private emitWebSocketEvent(type: string, data: any): void {
    const globalIo = (global as any).io;
    if (globalIo) {
      globalIo.emit(type, {
        type,
        data,
        timestamp: new Date()
      });
    }
  }

  /**
   * Process and index a new document
   */
  async processDocument(
    userId: string,
    title: string,
    content: string,
    contentType: string,
    metadata?: Record<string, any>
  ): Promise<DocumentProcessingResult> {
    try {
      // Process document into chunks
      const chunks = await this.documentService.processDocument(
        content,
        contentType,
        metadata
      );

      if (!chunks.success || !chunks.chunks) {
        throw new Error('Document processing failed');
      }

      // Generate embeddings for chunks
      const embeddedChunks = await Promise.all(
        chunks.chunks.map(async (chunk) => {
          const embedding = await this.aiService.generateEmbedding(chunk.content);
          return {
            ...chunk,
            embeddingVector: embedding.vector || []
          };
        })
      );

      // Store in vector database
      await this.vectorService.storeChunks(userId, embeddedChunks);

      // Update metrics
      this.metrics.documentsProcessed++;

      // Emit WebSocket event
      this.emitWebSocketEvent('document_processed', {
        userId,
        documentCount: chunks.chunks.length,
        processingTime: chunks.processingTime
      });

      return {
        success: true,
        documentId: uuidv4(),
        chunks: embeddedChunks,
        processingTime: chunks.processingTime,
        tokenCount: chunks.tokenCount
      };

    } catch (error) {
      console.error('Document processing failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        processingTime: 0,
        tokenCount: 0
      };
    }
  }

  /**
   * Search across user's knowledge base
   */
  async searchKnowledgeBase(
    userId: string,
    query: string,
    filters?: SearchFilters,
    maxResults: number = 20
  ): Promise<VectorSearchResult[]> {
    try {
      const queryEmbedding = await this.aiService.generateEmbedding(query);
      if (!queryEmbedding.success || !queryEmbedding.vector) {
        throw new Error('Failed to generate query embedding');
      }

      const results = await this.vectorService.search(
        queryEmbedding.vector,
        { ...filters, userId },
        maxResults
      );

      // Emit WebSocket event
      this.emitWebSocketEvent('search_results', {
        userId,
        query,
        resultCount: results.length
      });

      return results;
    } catch (error) {
      console.error('Knowledge base search failed:', error);
      throw new Error('Knowledge base search failed');
    }
  }
}
