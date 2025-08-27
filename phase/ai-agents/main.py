#!/usr/bin/env python3
"""
Brain Spark Phase 2 AI Agents Service
TreeQuest Integration and AI Orchestration
"""

import os
import logging
from contextlib import asynccontextmanager
from typing import Dict, Any

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
import uvicorn
from dotenv import load_dotenv

# Import TreeQuest components
from treequest_controller import TreeQuestController
from ai_orchestrator import AIOrchestrator
from cost_optimizer import CostOptimizer
from response_validator import ResponseValidator

# Import API routers
from routers import rag_router, enterprise_router, bookmark_router, analytics_router

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global services
treequest_controller: TreeQuestController = None
ai_orchestrator: AIOrchestrator = None
cost_optimizer: CostOptimizer = None
response_validator: ResponseValidator = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    global treequest_controller, ai_orchestrator, cost_optimizer, response_validator
    
    # Startup
    logger.info("🚀 Starting Brain Spark Phase 2 AI Agents Service...")
    
    try:
        # Initialize TreeQuest controller
        treequest_controller = TreeQuestController()
        await treequest_controller.initialize()
        logger.info("✅ TreeQuest controller initialized")
        
        # Initialize AI orchestrator
        ai_orchestrator = AIOrchestrator(treequest_controller)
        logger.info("✅ AI orchestrator initialized")
        
        # Initialize cost optimizer
        cost_optimizer = CostOptimizer()
        logger.info("✅ Cost optimizer initialized")
        
        # Initialize response validator
        response_validator = ResponseValidator()
        logger.info("✅ Response validator initialized")
        
        logger.info("🎯 All AI services initialized successfully")
        
    except Exception as e:
        logger.error(f"❌ Failed to initialize AI services: {e}")
        raise
    
    yield
    
    # Shutdown
    logger.info("🛑 Shutting down AI services...")
    if treequest_controller:
        await treequest_controller.cleanup()

# Create FastAPI application
app = FastAPI(
    title="Brain Spark Phase 2 AI Agents",
    description="Advanced AI orchestration and TreeQuest integration for Brain Spark",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Add middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3001").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=os.getenv("ALLOWED_HOSTS", "*").split(",")
)

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "brain-spark-ai-agents",
        "version": "2.0.0",
        "treequest_status": "connected" if treequest_controller else "disconnected",
        "ai_orchestrator_status": "ready" if ai_orchestrator else "not_ready"
    }

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with service information"""
    return {
        "message": "Brain Spark Phase 2 AI Agents Service",
        "version": "2.0.0",
        "status": "running",
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "rag": "/api/rag",
            "enterprise": "/api/enterprise",
            "bookmarks": "/api/bookmarks",
            "analytics": "/api/analytics"
        }
    }

# Include API routers
app.include_router(rag_router.router, prefix="/api/rag", tags=["RAG"])
app.include_router(enterprise_router.router, prefix="/api/enterprise", tags=["Enterprise"])
app.include_router(bookmark_router.router, prefix="/api/bookmarks", tags=["Bookmarks"])
app.include_router(analytics_router.router, prefix="/api/analytics", tags=["Analytics"])

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": str(exc),
            "service": "brain-spark-ai-agents"
        }
    )

# Dependency injection
def get_treequest_controller() -> TreeQuestController:
    """Get TreeQuest controller instance"""
    if not treequest_controller:
        raise HTTPException(status_code=503, detail="TreeQuest controller not available")
    return treequest_controller

def get_ai_orchestrator() -> AIOrchestrator:
    """Get AI orchestrator instance"""
    if not ai_orchestrator:
        raise HTTPException(status_code=503, detail="AI orchestrator not available")
    return ai_orchestrator

def get_cost_optimizer() -> CostOptimizer:
    """Get cost optimizer instance"""
    if not cost_optimizer:
        raise HTTPException(status_code=503, detail="Cost optimizer not available")
    return cost_optimizer

def get_response_validator() -> ResponseValidator:
    """Get response validator instance"""
    if not response_validator:
        raise HTTPException(status_code=503, detail="Response validator not available")
    return response_validator

# Configuration validation
def validate_configuration():
    """Validate required environment variables"""
    required_vars = [
        "OPENAI_API_KEY",
        "ANTHROPIC_API_KEY",
        "SUPABASE_URL",
        "SUPABASE_ANON_KEY"
    ]
    
    missing_vars = [var for var in required_vars if not os.getenv(var)]
    
    if missing_vars:
        logger.error(f"Missing required environment variables: {missing_vars}")
        raise ValueError(f"Missing required environment variables: {missing_vars}")
    
    logger.info("✅ Configuration validation passed")

if __name__ == "__main__":
    # Validate configuration
    validate_configuration()
    
    # Get configuration
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    reload = os.getenv("ENVIRONMENT", "development") == "development"
    
    logger.info(f"🌐 Starting server on {host}:{port}")
    
    # Start server
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=reload,
        log_level="info"
    )
