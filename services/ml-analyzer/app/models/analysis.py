"""Data models for analysis requests and results"""

from enum import Enum
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, HttpUrl, Field


class ListingType(str, Enum):
    """Property listing types"""
    FLAT = "FLAT"
    BACKROOM = "BACKROOM"
    SHACK = "SHACK"
    HOUSE = "HOUSE"
    APARTMENT = "APARTMENT"
    ROOM = "ROOM"


class QualityLabel(str, Enum):
    """Quality assessment labels"""
    EXCELLENT = "EXCELLENT"
    GOOD = "GOOD"
    ACCEPTABLE = "ACCEPTABLE"
    POOR = "POOR"
    DANGEROUS = "DANGEROUS"


class AnalysisRequest(BaseModel):
    """Request model for image analysis"""
    listing_id: str = Field(..., description="Unique identifier for the listing")
    listing_type: ListingType = Field(..., description="Type of property listing")
    image_urls: List[HttpUrl] = Field(..., min_items=1, description="List of image URLs to analyze")
    features: Optional[Dict[str, Any]] = Field(None, description="Additional property features")
    
    class Config:
        schema_extra = {
            "example": {
                "listing_id": "123e4567-e89b-12d3-a456-426614174000",
                "listing_type": "SHACK",
                "image_urls": [
                    "https://example.com/image1.jpg",
                    "https://example.com/image2.jpg"
                ],
                "features": {
                    "bedrooms": "1",
                    "electricity": "yes",
                    "water": "communal_tap",
                    "material": "corrugated_iron"
                }
            }
        }


class AnalysisResult(BaseModel):
    """Result model for image analysis"""
    listing_id: str = Field(..., description="Unique identifier for the listing")
    score: float = Field(..., ge=0.0, le=1.0, description="Quality score between 0 and 1")
    label: QualityLabel = Field(..., description="Quality assessment label")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Model confidence in the assessment")
    flags: List[str] = Field(default_factory=list, description="Quality flags and issues identified")
    suggestions: List[str] = Field(default_factory=list, description="Improvement suggestions")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional analysis metadata")
    
    class Config:
        schema_extra = {
            "example": {
                "listing_id": "123e4567-e89b-12d3-a456-426614174000",
                "score": 0.75,
                "label": "GOOD",
                "confidence": 0.85,
                "flags": ["good_structural_integrity", "adequate_ventilation"],
                "suggestions": ["consider_adding_windows", "improve_drainage_around_structure"],
                "metadata": {
                    "imageCount": 4,
                    "averageImageQuality": 0.8,
                    "structuralElements": ["walls", "roof", "door"],
                    "safetyFeatures": ["electricity_connection", "proper_foundation"]
                }
            }
        }


class ImageAnalysisResult(BaseModel):
    """Result model for individual image analysis"""
    image_url: str = Field(..., description="URL of the analyzed image")
    quality_score: float = Field(..., ge=0.0, le=1.0, description="Image quality score")
    detected_objects: List[str] = Field(default_factory=list, description="Objects detected in the image")
    structural_elements: List[str] = Field(default_factory=list, description="Structural elements identified")
    safety_issues: List[str] = Field(default_factory=list, description="Safety issues detected")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional image metadata")


class QualityAssessmentResult(BaseModel):
    """Result model for quality assessment"""
    score: float = Field(..., ge=0.0, le=1.0, description="Overall quality score")
    label: QualityLabel = Field(..., description="Quality label")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Assessment confidence")
    flags: List[str] = Field(default_factory=list, description="Quality flags")
    suggestions: List[str] = Field(default_factory=list, description="Improvement suggestions")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Assessment metadata")
