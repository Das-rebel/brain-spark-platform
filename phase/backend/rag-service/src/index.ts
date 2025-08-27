#!/usr/bin/env node

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

// Import services
import { RAGService } from './services/RAGService';
import { VectorDatabaseService } from './services/VectorDatabaseService';
import { DocumentProcessingService } from './services/DocumentProcessingService';
import { AIIntegrationService } from './services/AIIntegrationService';

// Import controllers
import { RAGController } from './controllers/RAGController';
import { DocumentController } from './controllers/DocumentController';
import { SearchController } from './controllers/SearchController';

// Import middleware
import { authMiddleware } from './middleware/auth';
import { rateLimitMiddleware } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';

// Import types
import { RAGConfig } from './types/RAGTypes';

// Load environment variables
dotenv.config();

class RAGServer {
  private app: express.Application;
  private server: any;
  private io: Server;
  private ragService: RAGService;
  private vectorService: VectorDatabaseService;
  private documentService: DocumentProcessingService;
  private aiService: AIIntegrationService;

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new Server(this.server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3001",
        methods: ["GET", "POST"]
      }
    });

    this.initializeServices();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupWebSocket();
    this.setupErrorHandling();
  }

  private async initializeServices() {
    try {
      // Initialize vector database service
      this.vectorService = new VectorDatabaseService();
      await this.vectorService.initialize();

      // Initialize document processing service
      this.documentService = new DocumentProcessingService();

      // Initialize AI integration service
      this.aiService = new AIIntegrationService();

      // Initialize RAG service
      this.ragService = new RAGService(
        this.vectorService,
        this.documentService,
        this.aiService
      );

      console.log('✅ RAG services initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize RAG services:', error);
      process.exit(1);
    }
  }

  private setupMiddleware() {
    // Security middleware
    this.app.use(helmet());
    this.app.use(cors({
      origin: process.env.FRONTEND_URL || "http://localhost:3001",
      credentials: true
    }));

    // Performance middleware
    this.app.use(compression());
    this.app.use(morgan('combined'));

    // Body parsing
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));

    // Rate limiting
    this.app.use(rateLimitMiddleware);

    // Authentication (optional for public endpoints)
    this.app.use('/api/rag', authMiddleware);
  }

  private setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        service: 'brain-spark-rag-service',
        version: '2.0.0',
        timestamp: new Date().toISOString()
      });
    });

    // API routes
    this.app.use('/api/rag', new RAGController(this.ragService).router);
    this.app.use('/api/documents', new DocumentController(this.documentService).router);
    this.app.use('/api/search', new SearchController(this.ragService).router);

    // WebSocket endpoint info
    this.app.get('/api/ws-info', (req, res) => {
      res.json({
        websocket: true,
        endpoint: '/socket.io/',
        events: ['document_processed', 'rag_response', 'search_results']
      });
    });
  }

  private setupWebSocket() {
    this.io.on('connection', (socket) => {
      console.log(`🔌 Client connected: ${socket.id}`);

      // Handle document processing updates
      socket.on('subscribe_document', (documentId: string) => {
        socket.join(`document_${documentId}`);
        console.log(`📄 Client ${socket.id} subscribed to document ${documentId}`);
      });

      // Handle RAG query subscriptions
      socket.on('subscribe_rag', (queryId: string) => {
        socket.join(`rag_${queryId}`);
        console.log(`🤖 Client ${socket.id} subscribed to RAG query ${queryId}`);
      });

      socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
      });
    });

    // Make io available to services
    (global as any).io = this.io;
  }

  private setupErrorHandling() {
    this.app.use(errorHandler);
  }

  public start(port: number = 3001) {
    this.server.listen(port, () => {
      console.log(`🚀 Brain Spark RAG Service running on port ${port}`);
      console.log(`📊 Health check: http://localhost:${port}/health`);
      console.log(`🔌 WebSocket: ws://localhost:${port}/socket.io/`);
      console.log(`📚 API docs: http://localhost:${port}/api/docs`);
    });
  }
}

// Start the server
const server = new RAGServer();
server.start(parseInt(process.env.RAG_SERVICE_PORT || '3001'));

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  server.server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  server.server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});
