"""Image analysis service for property images"""

import asyncio
import aiohttp
from typing import List, Dict, Any
from PIL import Image
import io
import structlog

from app.models.analysis import ImageAnalysisResult, ListingType
from app.core.config import get_settings

logger = structlog.get_logger(__name__)


class ImageAnalyzer:
    """Service for analyzing property images"""
    
    def __init__(self):
        self.models_loaded = False
        self.settings = get_settings()
    
    async def load_models(self):
        """Load ML models for image analysis"""
        try:
            logger.info("Loading image analysis models")
            # In a real implementation, this would load actual ML models
            # For now, we'll simulate model loading
            await asyncio.sleep(0.1)  # Simulate loading time
            self.models_loaded = True
            logger.info("Image analysis models loaded successfully")
        except Exception as e:
            logger.error("Failed to load image analysis models", error=str(e))
            raise
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about loaded models"""
        return {
            "object_detection": {
                "name": "YOLOv8-nano",
                "version": "8.0.0",
                "loaded": self.models_loaded
            },
            "quality_assessment": {
                "name": "Custom CNN",
                "version": "1.0.0",
                "loaded": self.models_loaded
            }
        }
    
    async def analyze_images(
        self, 
        image_urls: List[str], 
        listing_type: ListingType
    ) -> List[ImageAnalysisResult]:
        """Analyze a list of property images"""
        if not self.models_loaded:
            raise RuntimeError("Models not loaded")
        
        logger.info("Starting image analysis", image_count=len(image_urls), listing_type=listing_type)
        
        results = []
        async with aiohttp.ClientSession() as session:
            for image_url in image_urls:
                try:
                    result = await self._analyze_single_image(session, image_url, listing_type)
                    results.append(result)
                except Exception as e:
                    logger.error("Failed to analyze image", image_url=image_url, error=str(e))
                    # Create a failed result
                    results.append(ImageAnalysisResult(
                        image_url=image_url,
                        quality_score=0.0,
                        detected_objects=[],
                        structural_elements=[],
                        safety_issues=["analysis_failed"],
                        metadata={"error": str(e)}
                    ))
        
        logger.info("Image analysis completed", processed_count=len(results))
        return results
    
    async def _analyze_single_image(
        self, 
        session: aiohttp.ClientSession, 
        image_url: str, 
        listing_type: ListingType
    ) -> ImageAnalysisResult:
        """Analyze a single image"""
        logger.debug("Analyzing single image", image_url=image_url)
        
        # Download image
        async with session.get(image_url) as response:
            if response.status != 200:
                raise ValueError(f"Failed to download image: HTTP {response.status}")
            
            image_data = await response.read()
            if len(image_data) > self.settings.MAX_IMAGE_SIZE:
                raise ValueError("Image too large")
        
        # Process image
        try:
            image = Image.open(io.BytesIO(image_data))
            width, height = image.size
            
            # Simulate ML analysis based on listing type
            if listing_type == ListingType.SHACK:
                return await self._analyze_shack_image(image, image_url)
            elif listing_type == ListingType.FLAT:
                return await self._analyze_flat_image(image, image_url)
            elif listing_type == ListingType.BACKROOM:
                return await self._analyze_backroom_image(image, image_url)
            else:
                return await self._analyze_generic_image(image, image_url)
                
        except Exception as e:
            logger.error("Image processing failed", image_url=image_url, error=str(e))
            raise
    
    async def _analyze_shack_image(self, image: Image.Image, image_url: str) -> ImageAnalysisResult:
        """Analyze shack/informal settlement image"""
        # Simulate ML analysis for shacks
        width, height = image.size
        quality_score = min(1.0, (width * height) / (640 * 480))  # Basic quality based on resolution
        
        # Simulate object detection
        detected_objects = ["building", "roof", "walls"]
        structural_elements = ["corrugated_iron_roof", "concrete_foundation"]
        safety_issues = []
        
        # Basic quality checks
        if quality_score < 0.3:
            safety_issues.append("low_image_quality")
        
        # Simulate structural analysis
        if width > 800 and height > 600:
            structural_elements.extend(["door", "windows"])
            quality_score += 0.1
        
        return ImageAnalysisResult(
            image_url=image_url,
            quality_score=min(1.0, quality_score),
            detected_objects=detected_objects,
            structural_elements=structural_elements,
            safety_issues=safety_issues,
            metadata={
                "width": width,
                "height": height,
                "format": image.format,
                "mode": image.mode
            }
        )
    
    async def _analyze_flat_image(self, image: Image.Image, image_url: str) -> ImageAnalysisResult:
        """Analyze flat/apartment image"""
        width, height = image.size
        quality_score = min(1.0, (width * height) / (800 * 600))
        
        detected_objects = ["room", "furniture", "windows"]
        structural_elements = ["walls", "ceiling", "flooring"]
        safety_issues = []
        
        if quality_score < 0.4:
            safety_issues.append("low_image_quality")
        
        return ImageAnalysisResult(
            image_url=image_url,
            quality_score=min(1.0, quality_score),
            detected_objects=detected_objects,
            structural_elements=structural_elements,
            safety_issues=safety_issues,
            metadata={
                "width": width,
                "height": height,
                "format": image.format,
                "mode": image.mode
            }
        )
    
    async def _analyze_backroom_image(self, image: Image.Image, image_url: str) -> ImageAnalysisResult:
        """Analyze backroom image"""
        width, height = image.size
        quality_score = min(1.0, (width * height) / (640 * 480))
        
        detected_objects = ["room", "bed", "door"]
        structural_elements = ["walls", "roof", "entrance"]
        safety_issues = []
        
        if quality_score < 0.35:
            safety_issues.append("low_image_quality")
        
        return ImageAnalysisResult(
            image_url=image_url,
            quality_score=min(1.0, quality_score),
            detected_objects=detected_objects,
            structural_elements=structural_elements,
            safety_issues=safety_issues,
            metadata={
                "width": width,
                "height": height,
                "format": image.format,
                "mode": image.mode
            }
        )
    
    async def _analyze_generic_image(self, image: Image.Image, image_url: str) -> ImageAnalysisResult:
        """Analyze generic property image"""
        width, height = image.size
        quality_score = min(1.0, (width * height) / (640 * 480))
        
        detected_objects = ["building"]
        structural_elements = ["structure"]
        safety_issues = []
        
        if quality_score < 0.3:
            safety_issues.append("low_image_quality")
        
        return ImageAnalysisResult(
            image_url=image_url,
            quality_score=min(1.0, quality_score),
            detected_objects=detected_objects,
            structural_elements=structural_elements,
            safety_issues=safety_issues,
            metadata={
                "width": width,
                "height": height,
                "format": image.format,
                "mode": image.mode
            }
        )
