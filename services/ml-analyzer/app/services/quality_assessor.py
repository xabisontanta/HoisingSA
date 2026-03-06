"""Quality assessment service for property analysis"""

import asyncio
from typing import List, Dict, Any
import structlog

from app.models.analysis import (
    ImageAnalysisResult, 
    QualityAssessmentResult, 
    QualityLabel, 
    ListingType
)
from app.core.config import get_settings

logger = structlog.get_logger(__name__)


class QualityAssessor:
    """Service for assessing property quality based on image analysis"""
    
    def __init__(self):
        self.models_loaded = False
        self.settings = get_settings()
    
    async def load_models(self):
        """Load ML models for quality assessment"""
        try:
            logger.info("Loading quality assessment models")
            # In a real implementation, this would load actual ML models
            # For now, we'll simulate model loading
            await asyncio.sleep(0.1)  # Simulate loading time
            self.models_loaded = True
            logger.info("Quality assessment models loaded successfully")
        except Exception as e:
            logger.error("Failed to load quality assessment models", error=str(e))
            raise
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about loaded models"""
        return {
            "quality_classifier": {
                "name": "Property Quality CNN",
                "version": "1.0.0",
                "loaded": self.models_loaded
            },
            "safety_detector": {
                "name": "Safety Risk Detector",
                "version": "1.0.0",
                "loaded": self.models_loaded
            }
        }
    
    async def assess_quality(
        self,
        analysis_results: List[ImageAnalysisResult],
        listing_type: ListingType,
        features: Dict[str, Any] = None
    ) -> QualityAssessmentResult:
        """Assess overall quality based on image analysis results and features"""
        if not self.models_loaded:
            raise RuntimeError("Models not loaded")
        
        logger.info(
            "Starting quality assessment",
            image_count=len(analysis_results),
            listing_type=listing_type
        )
        
        if not analysis_results:
            return QualityAssessmentResult(
                score=0.0,
                label=QualityLabel.POOR,
                confidence=1.0,
                flags=["no_images_provided"],
                suggestions=["upload_property_images"],
                metadata={"reason": "No images provided for analysis"}
            )
        
        # Calculate base quality score from images
        base_score = self._calculate_base_score(analysis_results)
        
        # Apply listing type specific assessment
        if listing_type == ListingType.SHACK:
            return await self._assess_shack_quality(analysis_results, features, base_score)
        elif listing_type == ListingType.FLAT:
            return await self._assess_flat_quality(analysis_results, features, base_score)
        elif listing_type == ListingType.BACKROOM:
            return await self._assess_backroom_quality(analysis_results, features, base_score)
        else:
            return await self._assess_generic_quality(analysis_results, features, base_score)
    
    def _calculate_base_score(self, analysis_results: List[ImageAnalysisResult]) -> float:
        """Calculate base quality score from image analysis results"""
        if not analysis_results:
            return 0.0
        
        # Average image quality scores
        quality_scores = [result.quality_score for result in analysis_results]
        avg_quality = sum(quality_scores) / len(quality_scores)
        
        # Bonus for having multiple images
        image_count_bonus = min(0.2, len(analysis_results) * 0.05)
        
        # Penalty for safety issues
        total_safety_issues = sum(len(result.safety_issues) for result in analysis_results)
        safety_penalty = min(0.3, total_safety_issues * 0.1)
        
        base_score = avg_quality + image_count_bonus - safety_penalty
        return max(0.0, min(1.0, base_score))
    
    async def _assess_shack_quality(
        self,
        analysis_results: List[ImageAnalysisResult],
        features: Dict[str, Any],
        base_score: float
    ) -> QualityAssessmentResult:
        """Assess quality specifically for shacks/informal settlements"""
        score = base_score
        flags = []
        suggestions = []
        confidence = 0.8
        
        # Check structural elements across all images
        all_structural_elements = set()
        for result in analysis_results:
            all_structural_elements.update(result.structural_elements)
        
        # Essential structural elements for shacks
        if "roof" in all_structural_elements or "corrugated_iron_roof" in all_structural_elements:
            flags.append("has_roof_structure")
            score += 0.1
        else:
            flags.append("missing_roof_visibility")
            suggestions.append("ensure_roof_is_visible_in_photos")
        
        if "walls" in all_structural_elements:
            flags.append("has_wall_structure")
            score += 0.1
        else:
            suggestions.append("show_wall_construction_in_photos")
        
        if "concrete_foundation" in all_structural_elements:
            flags.append("has_foundation")
            score += 0.15
        else:
            suggestions.append("consider_concrete_foundation")
        
        # Check features if provided
        if features:
            # Electricity
            if features.get("electricity") == "yes":
                flags.append("has_electricity")
                score += 0.1
            elif features.get("electricity") == "no":
                suggestions.append("consider_electricity_connection")
            
            # Water access
            water_access = features.get("water", "").lower()
            if "municipal" in water_access or "tap" in water_access:
                flags.append("has_water_access")
                score += 0.1
            else:
                suggestions.append("improve_water_access")
            
            # Material quality
            material = features.get("material", "").lower()
            if "brick" in material or "concrete" in material:
                flags.append("quality_building_material")
                score += 0.15
            elif "corrugated" in material:
                flags.append("standard_informal_material")
            
            # Flooring
            flooring = features.get("flooring", "").lower()
            if "concrete" in flooring or "tiles" in flooring:
                flags.append("solid_flooring")
                score += 0.1
            else:
                suggestions.append("consider_concrete_flooring")
        
        # Safety checks
        all_safety_issues = set()
        for result in analysis_results:
            all_safety_issues.update(result.safety_issues)
        
        if "low_image_quality" in all_safety_issues:
            suggestions.append("upload_higher_quality_images")
            confidence -= 0.1
        
        # Determine quality label
        score = max(0.0, min(1.0, score))
        
        if score >= 0.8:
            label = QualityLabel.EXCELLENT
        elif score >= 0.65:
            label = QualityLabel.GOOD
        elif score >= 0.45:
            label = QualityLabel.ACCEPTABLE
        elif score >= 0.25:
            label = QualityLabel.POOR
        else:
            label = QualityLabel.DANGEROUS
            flags.append("requires_immediate_attention")
        
        # Add general suggestions for shacks
        if score < 0.7:
            suggestions.extend([
                "improve_structural_integrity",
                "ensure_proper_ventilation",
                "consider_weatherproofing"
            ])
        
        return QualityAssessmentResult(
            score=score,
            label=label,
            confidence=max(0.5, min(1.0, confidence)),
            flags=list(set(flags)),
            suggestions=list(set(suggestions)),
            metadata={
                "listing_type": "SHACK",
                "image_count": len(analysis_results),
                "structural_elements_found": list(all_structural_elements),
                "features_analyzed": bool(features)
            }
        )
    
    async def _assess_flat_quality(
        self,
        analysis_results: List[ImageAnalysisResult],
        features: Dict[str, Any],
        base_score: float
    ) -> QualityAssessmentResult:
        """Assess quality for flats/apartments"""
        score = base_score
        flags = []
        suggestions = []
        confidence = 0.85
        
        # Check for modern amenities
        all_objects = set()
        for result in analysis_results:
            all_objects.update(result.detected_objects)
        
        if "furniture" in all_objects:
            flags.append("furnished")
            score += 0.1
        
        if "windows" in all_objects:
            flags.append("has_windows")
            score += 0.05
        
        # Feature-based assessment
        if features:
            bedrooms = features.get("bedrooms", "0")
            if bedrooms.isdigit() and int(bedrooms) >= 2:
                flags.append("multiple_bedrooms")
                score += 0.1
            
            if features.get("parking") == "yes":
                flags.append("has_parking")
                score += 0.05
            
            if features.get("security") == "yes":
                flags.append("has_security")
                score += 0.05
        
        # Determine label
        score = max(0.0, min(1.0, score))
        
        if score >= 0.8:
            label = QualityLabel.EXCELLENT
        elif score >= 0.6:
            label = QualityLabel.GOOD
        elif score >= 0.4:
            label = QualityLabel.ACCEPTABLE
        else:
            label = QualityLabel.POOR
        
        if score < 0.6:
            suggestions.extend([
                "improve_lighting_in_photos",
                "show_all_rooms",
                "highlight_amenities"
            ])
        
        return QualityAssessmentResult(
            score=score,
            label=label,
            confidence=confidence,
            flags=flags,
            suggestions=suggestions,
            metadata={
                "listing_type": "FLAT",
                "image_count": len(analysis_results)
            }
        )
    
    async def _assess_backroom_quality(
        self,
        analysis_results: List[ImageAnalysisResult],
        features: Dict[str, Any],
        base_score: float
    ) -> QualityAssessmentResult:
        """Assess quality for backrooms"""
        score = base_score
        flags = []
        suggestions = []
        confidence = 0.8
        
        # Check for privacy and independence
        all_objects = set()
        for result in analysis_results:
            all_objects.update(result.detected_objects)
        
        if "door" in all_objects:
            flags.append("private_entrance")
            score += 0.1
        else:
            suggestions.append("show_entrance_in_photos")
        
        # Feature-based assessment
        if features:
            if features.get("bathrooms") == "private":
                flags.append("private_bathroom")
                score += 0.15
            elif features.get("bathrooms") == "shared":
                flags.append("shared_bathroom")
            
            if features.get("wifi") == "yes":
                flags.append("has_wifi")
                score += 0.05
        
        # Determine label
        score = max(0.0, min(1.0, score))
        
        if score >= 0.75:
            label = QualityLabel.EXCELLENT
        elif score >= 0.55:
            label = QualityLabel.GOOD
        elif score >= 0.35:
            label = QualityLabel.ACCEPTABLE
        else:
            label = QualityLabel.POOR
        
        if score < 0.6:
            suggestions.extend([
                "show_privacy_features",
                "highlight_independence",
                "show_storage_space"
            ])
        
        return QualityAssessmentResult(
            score=score,
            label=label,
            confidence=confidence,
            flags=flags,
            suggestions=suggestions,
            metadata={
                "listing_type": "BACKROOM",
                "image_count": len(analysis_results)
            }
        )
    
    async def _assess_generic_quality(
        self,
        analysis_results: List[ImageAnalysisResult],
        features: Dict[str, Any],
        base_score: float
    ) -> QualityAssessmentResult:
        """Generic quality assessment for other property types"""
        score = base_score
        flags = ["generic_assessment"]
        suggestions = []
        confidence = 0.7
        
        # Basic quality checks
        if len(analysis_results) < 3:
            suggestions.append("upload_more_images")
        
        if score < 0.5:
            suggestions.extend([
                "improve_image_quality",
                "show_key_features",
                "ensure_good_lighting"
            ])
        
        # Determine label
        score = max(0.0, min(1.0, score))
        
        if score >= 0.7:
            label = QualityLabel.GOOD
        elif score >= 0.4:
            label = QualityLabel.ACCEPTABLE
        else:
            label = QualityLabel.POOR
        
        return QualityAssessmentResult(
            score=score,
            label=label,
            confidence=confidence,
            flags=flags,
            suggestions=suggestions,
            metadata={
                "listing_type": "GENERIC",
                "image_count": len(analysis_results)
            }
        )
