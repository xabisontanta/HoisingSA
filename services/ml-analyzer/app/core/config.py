"""Configuration settings for ML Analyzer Service"""

import os
from functools import lru_cache
from typing import Optional
from pydantic import Field

try:
    from pydantic_settings import BaseSettings
except ImportError:
    from pydantic import BaseSettings


class Settings(BaseSettings):
    """Application settings"""
    
    # Service configuration
    DEBUG: bool = Field(default=False, env="DEBUG")
    SERVICE_NAME: str = Field(default="ml-analyzer", env="SERVICE_NAME")
    VERSION: str = Field(default="1.0.0", env="VERSION")
    
    # Redis configuration
    REDIS_URL: str = Field(default="redis://localhost:6379", env="REDIS_URL")
    REDIS_DB: int = Field(default=0, env="REDIS_DB")
    
    # ML Model configuration
    MODEL_PATH: str = Field(default="./models", env="MODEL_PATH")
    MODEL_CACHE_TTL: int = Field(default=3600, env="MODEL_CACHE_TTL")
    
    # Image processing
    MAX_IMAGE_SIZE: int = Field(default=10 * 1024 * 1024, env="MAX_IMAGE_SIZE")  # 10MB
    SUPPORTED_FORMATS: list = Field(default=["jpg", "jpeg", "png", "webp"], env="SUPPORTED_FORMATS")
    
    # Analysis configuration
    ANALYSIS_TIMEOUT: int = Field(default=300, env="ANALYSIS_TIMEOUT")  # 5 minutes
    BATCH_SIZE: int = Field(default=10, env="BATCH_SIZE")
    
    # Logging
    LOG_LEVEL: str = Field(default="INFO", env="LOG_LEVEL")
    LOG_FORMAT: str = Field(default="json", env="LOG_FORMAT")
    
    # External services
    BACKEND_API_URL: str = Field(default="http://localhost:4000", env="BACKEND_API_URL")
    
    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()
