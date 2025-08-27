// RAG Service Types for Brain Spark Phase 2

export interface RAGConfig {
  vectorDatabase: {
    type: 'pinecone' | 'weaviate' | 'elasticsearch';
    config: PineconeConfig | WeaviateConfig | ElasticsearchConfig;
  };
  aiProviders: {
    primary: AIProvider;
    fallback: AIProvider[];
    embedding: AIProvider;
  };
  documentProcessing: {
    maxFileSize: number;
    supportedFormats: string[];
    chunkSize: number;
    chunkOverlap: number;
  };
  search: {
    maxResults: number;
    similarityThreshold: number;
    hybridSearch: boolean;
  };
}

export interface PineconeConfig {
  apiKey: string;
  environment: string;
  indexName: string;
  dimension: number;
}

export interface WeaviateConfig {
  url: string;
  apiKey?: string;
  className: string;
  dimension: number;
}

export interface ElasticsearchConfig {
  url: string;
  username?: string;
  password?: string;
  indexName: string;
}

export interface AIProvider {
  name: string;
  apiKey: string;
  model: string;
  baseUrl?: string;
  maxTokens: number;
  temperature: number;
  costPerToken: number;
}

export interface Document {
  id: string;
  userId: string;
  organizationId?: string;
  title: string;
  content: string;
  contentType: 'text' | 'pdf' | 'markdown' | 'html' | 'image';
  sourceUrl?: string;
  sourcePlatform?: string;
  metadata: Record<string, any>;
  embeddingVector?: number[];
  tokenCount: number;
  processedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  isArchived: boolean;
  tags: string[];
  categories: string[];
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  embeddingVector: number[];
  tokenCount: number;
  chunkIndex: number;
  metadata: Record<string, any>;
}

export interface RAGQuery {
  id: string;
  userId: string;
  organizationId?: string;
  query: string;
  context?: string;
  filters?: SearchFilters;
  maxResults: number;
  includeSources: boolean;
  createdAt: Date;
}

export interface RAGResponse {
  id: string;
  queryId: string;
  answer: string;
  sources: DocumentSource[];
  confidence: number;
  processingTime: number;
  tokensUsed: number;
  cost: number;
  createdAt: Date;
}

export interface DocumentSource {
  documentId: string;
  title: string;
  content: string;
  similarity: number;
  chunkIndex: number;
  metadata: Record<string, any>;
}

export interface SearchFilters {
  tags?: string[];
  categories?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  contentType?: string[];
  sourcePlatform?: string[];
  minSimilarity?: number;
}

export interface VectorSearchResult {
  id: string;
  score: number;
  metadata: Record<string, any>;
  content: string;
}

export interface DocumentProcessingResult {
  success: boolean;
  documentId?: string;
  chunks?: DocumentChunk[];
  error?: string;
  processingTime: number;
  tokenCount: number;
}

export interface EmbeddingResult {
  success: boolean;
  vector?: number[];
  tokenCount?: number;
  error?: string;
}

export interface AIGenerationResult {
  success: boolean;
  content?: string;
  tokensUsed?: number;
  cost?: number;
  error?: string;
}

export interface KnowledgeBase {
  id: string;
  userId: string;
  organizationId?: string;
  name: string;
  description?: string;
  documentCount: number;
  totalTokens: number;
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
}

export interface UserPreferences {
  userId: string;
  aiModel: string;
  responseStyle: 'concise' | 'detailed' | 'academic' | 'casual';
  includeSources: boolean;
  maxResponseLength: number;
  preferredCategories: string[];
  excludedTags: string[];
}

export interface ProcessingQueue {
  id: string;
  userId: string;
  documentId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

export interface RAGMetrics {
  totalQueries: number;
  averageResponseTime: number;
  totalTokensUsed: number;
  totalCost: number;
  documentsProcessed: number;
  vectorSearchAccuracy: number;
  userSatisfaction: number;
}

export interface WebSocketEvent {
  type: 'document_processed' | 'rag_response' | 'search_results' | 'error';
  data: any;
  timestamp: Date;
}

// API Request/Response Types
export interface CreateDocumentRequest {
  title: string;
  content: string;
  contentType: string;
  sourceUrl?: string;
  sourcePlatform?: string;
  tags?: string[];
  categories?: string[];
  metadata?: Record<string, any>;
}

export interface CreateDocumentResponse {
  success: boolean;
  documentId: string;
  chunks: DocumentChunk[];
  processingTime: number;
}

export interface RAGQueryRequest {
  query: string;
  context?: string;
  filters?: SearchFilters;
  maxResults?: number;
  includeSources?: boolean;
}

export interface RAGQueryResponse {
  success: boolean;
  responseId: string;
  answer: string;
  sources: DocumentSource[];
  confidence: number;
  processingTime: number;
}

export interface SearchRequest {
  query: string;
  filters?: SearchFilters;
  maxResults?: number;
  includeVectors?: boolean;
}

export interface SearchResponse {
  success: boolean;
  results: VectorSearchResult[];
  totalResults: number;
  processingTime: number;
}

// Error Types
export interface RAGError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

export enum ErrorCodes {
  DOCUMENT_PROCESSING_FAILED = 'DOCUMENT_PROCESSING_FAILED',
  VECTOR_SEARCH_FAILED = 'VECTOR_SEARCH_FAILED',
  AI_GENERATION_FAILED = 'AI_GENERATION_FAILED',
  AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  INVALID_REQUEST = 'INVALID_REQUEST',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}
