"""Redis client utilities for ML Analyzer Service"""

import redis.asyncio as redis
from typing import Optional
import structlog

from app.core.config import get_settings

logger = structlog.get_logger(__name__)

_redis_client: Optional[redis.Redis] = None


async def get_redis_client() -> redis.Redis:
    """Get Redis client instance"""
    global _redis_client
    
    if _redis_client is None:
        settings = get_settings()
        _redis_client = redis.from_url(
            settings.REDIS_URL,
            db=settings.REDIS_DB,
            decode_responses=True
        )
        logger.info("Redis client initialized", url=settings.REDIS_URL)
    
    return _redis_client


async def close_redis_client():
    """Close Redis client connection"""
    global _redis_client
    
    if _redis_client:
        await _redis_client.close()
        _redis_client = None
        logger.info("Redis client connection closed")
