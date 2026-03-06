"""
Housing Listings ML Analyzer Service

This service provides machine learning-based analysis for property images,
specifically focusing on quality assessment of informal settlements (shacks).
"""

import os
import logging
from contextlib import asynccontextmanager
from typing import List, Dict, Any, Optional

from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, HttpUrl, Field
import uvicorn
from redis import Redis
import structlog

from app.core.config import get_settings
from app.core.logging import setup_logging
from app.services.image_analyzer import ImageAnalyzer
from app.services.quality_assessor import QualityAssessor
from app.models.analysis import AnalysisRequest, AnalysisResult, QualityLabel
from app.utils.redis_client import get_redis_client

# Setup structured logging
setup_logging()
logger = structlog.get_logger(__name__)

# Global variables for services
image_analyzer: Optional[ImageAnalyzer] = None
quality_assessor: Optional[QualityAssessor] = None
redis_client: Optional[Redis] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager for startup and shutdown events."""
    global image_analyzer, quality_assessor, redis_client
    
    settings = get_settings()
    logger.info("Starting ML Analyzer Service", version="1.0.0")
    
    try:
        # Initialize Redis client
        redis_client = get_redis_client()
        await redis_client.ping()
        logger.info("Redis connection established")
        
        # Initialize ML services
        image_analyzer = ImageAnalyzer()
        quality_assessor = QualityAssessor()
        
        # Load ML models
        await image_analyzer.load_models()
        await quality_assessor.load_models()
        
        logger.info("ML models loaded successfully")
        
        yield
        
    except Exception as e:
        logger.error("Failed to initialize services", error=str(e))
        raise
    finally:
        # Cleanup
        if redis_client:
            await redis_client.close()
        logger.info("ML Analyzer Service shutdown complete")


# Create FastAPI application
app = FastAPI(
    title="Housing Listings ML Analyzer",
    description="Machine learning service for property image analysis and quality assessment",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint for service monitoring."""
    try:
        # Check Redis connection
        if redis_client:
            await redis_client.ping()
        
        # Check if models are loaded
        models_loaded = (
            image_analyzer is not None and 
            quality_assessor is not None and
            image_analyzer.models_loaded and
            quality_assessor.models_loaded
        )
        
        return {
            "status": "healthy",
            "service": "ml-analyzer",
            "version": "1.0.0",
            "models_loaded": models_loaded,
            "redis_connected": redis_client is not None
        }
    except Exception as e:
        logger.error("Health check failed", error=str(e))
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e)
            }
        )


# Analysis endpoints
@app.post("/analyze", response_model=AnalysisResult)
async def analyze_images(
    request: AnalysisRequest,
    background_tasks: BackgroundTasks
):
    """
    Analyze property images for quality assessment.
    
    This endpoint performs comprehensive analysis of property images,
    including structural assessment, safety evaluation, and quality scoring.
    """
    try:
        logger.info(
            "Starting image analysis",
            listing_id=request.listing_id,
            image_count=len(request.image_urls),
            listing_type=request.listing_type
        )
        
        if not image_analyzer or not quality_assessor:
            raise HTTPException(
                status_code=503,
                detail="ML services not initialized"
            )
        
        # Perform image analysis
        analysis_results = await image_analyzer.analyze_images(
            image_urls=request.image_urls,
            listing_type=request.listing_type
        )
        
        # Assess quality based on analysis results
        quality_result = await quality_assessor.assess_quality(
            analysis_results=analysis_results,
            listing_type=request.listing_type,
            features=request.features or {}
        )
        
        # Create final result
        result = AnalysisResult(
            listing_id=request.listing_id,
            score=quality_result.score,
            label=quality_result.label,
            confidence=quality_result.confidence,
            flags=quality_result.flags,
            suggestions=quality_result.suggestions,
            metadata=quality_result.metadata
        )
        
        # Store result in Redis for caching
        background_tasks.add_task(
            cache_analysis_result,
            request.listing_id,
            result
        )
        
        logger.info(
            "Analysis completed",
            listing_id=request.listing_id,
            score=result.score,
            label=result.label,
            confidence=result.confidence
        )
        
        return result
        
    except Exception as e:
        logger.error(
            "Analysis failed",
            listing_id=request.listing_id,
            error=str(e)
        )
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )


@app.get("/analyze/{listing_id}", response_model=AnalysisResult)
async def get_analysis_result(listing_id: str):
    """Get cached analysis result for a listing."""
    try:
        if not redis_client:
            raise HTTPException(
                status_code=503,
                detail="Redis not available"
            )
        
        # Try to get cached result
        cached_result = await redis_client.get(f"analysis:{listing_id}")
        if cached_result:
            import json
            result_data = json.loads(cached_result)
            return AnalysisResult(**result_data)
        
        raise HTTPException(
            status_code=404,
            detail="Analysis result not found"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            "Failed to retrieve analysis result",
            listing_id=listing_id,
            error=str(e)
        )
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve analysis result"
        )


@app.post("/analyze/batch")
async def analyze_batch(
    requests: List[AnalysisRequest],
    background_tasks: BackgroundTasks
):
    """Analyze multiple listings in batch."""
    try:
        logger.info("Starting batch analysis", batch_size=len(requests))
        
        results = []
        for request in requests:
            try:
                result = await analyze_images(request, background_tasks)
                results.append({
                    "listing_id": request.listing_id,
                    "status": "success",
                    "result": result
                })
            except Exception as e:
                logger.error(
                    "Batch analysis item failed",
                    listing_id=request.listing_id,
                    error=str(e)
                )
                results.append({
                    "listing_id": request.listing_id,
                    "status": "error",
                    "error": str(e)
                })
        
        return {
            "batch_size": len(requests),
            "results": results,
            "success_count": len([r for r in results if r["status"] == "success"]),
            "error_count": len([r for r in results if r["status"] == "error"])
        }
        
    except Exception as e:
        logger.error("Batch analysis failed", error=str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Batch analysis failed: {str(e)}"
        )


# Utility endpoints
@app.get("/models/status")
async def get_models_status():
    """Get status of loaded ML models."""
    try:
        status = {
            "image_analyzer": {
                "loaded": image_analyzer is not None and image_analyzer.models_loaded,
                "models": image_analyzer.get_model_info() if image_analyzer else {}
            },
            "quality_assessor": {
                "loaded": quality_assessor is not None and quality_assessor.models_loaded,
                "models": quality_assessor.get_model_info() if quality_assessor else {}
            }
        }
        return status
    except Exception as e:
        logger.error("Failed to get models status", error=str(e))
        raise HTTPException(
            status_code=500,
            detail="Failed to get models status"
        )


@app.post("/models/reload")
async def reload_models():
    """Reload ML models (admin endpoint)."""
    try:
        global image_analyzer, quality_assessor
        
        logger.info("Reloading ML models")
        
        if image_analyzer:
            await image_analyzer.load_models()
        
        if quality_assessor:
            await quality_assessor.load_models()
        
        logger.info("ML models reloaded successfully")
        
        return {"status": "success", "message": "Models reloaded"}
        
    except Exception as e:
        logger.error("Failed to reload models", error=str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Failed to reload models: {str(e)}"
        )


# Background tasks
async def cache_analysis_result(listing_id: str, result: AnalysisResult):
    """Cache analysis result in Redis."""
    try:
        if redis_client:
            import json
            result_json = json.dumps(result.dict())
            await redis_client.setex(
                f"analysis:{listing_id}",
                3600,  # 1 hour TTL
                result_json
            )
            logger.debug("Analysis result cached", listing_id=listing_id)
    except Exception as e:
        logger.error(
            "Failed to cache analysis result",
            listing_id=listing_id,
            error=str(e)
        )


# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler."""
    logger.error(
        "Unhandled exception",
        path=request.url.path,
        method=request.method,
        error=str(exc)
    )
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": "An unexpected error occurred"
        }
    )


if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level="info"
    )
