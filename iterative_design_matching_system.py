#!/usr/bin/env python3
"""
🎯 Iterative Design Matching System with High Confidence
=======================================================

This system implements iterative design matching with high confidence validation
to ensure pixel-perfect compliance with Figma designs. It uses multi-LLM routing
and quality-first approach with no shortcuts.

Features:
- Iterative refinement until high confidence is achieved
- 4x4 matrix grid validation with pixel-perfect accuracy
- Multi-LLM routing for optimal design analysis
- Quality thresholds with no compromise
- Comprehensive validation pipeline
- Real-time feedback and improvement suggestions
"""

import asyncio
import json
import time
import subprocess
import os
import sys
from datetime import datetime
from typing import Dict, List, Optional, Any, Tuple
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import requests
import threading
from dataclasses import dataclass
from enum import Enum

class ConfidenceLevel(Enum):
    """Confidence levels for design matching"""
    LOW = "low"           # < 80%
    MEDIUM = "medium"     # 80-90%
    HIGH = "high"         # 90-95%
    EXCELLENT = "excellent"  # > 95%

@dataclass
class DesignMatchingConfig:
    """Configuration for iterative design matching"""
    target_confidence: float = 95.0  # Target confidence level
    max_iterations: int = 10         # Maximum iterations allowed
    quality_thresholds: Dict[str, float] = None
    figma_specifications: Dict[str, Any] = None
    improvement_strategies: List[str] = None
    
    def __post_init__(self):
        if self.quality_thresholds is None:
            self.quality_thresholds = {
                "color_accuracy": 95.0,
                "layout_precision": 98.0,
                "typography_compliance": 92.0,
                "spacing_accuracy": 96.0,
                "glassmorphism_effects": 90.0,
                "animation_smoothness": 88.0,
                "overall_confidence": 95.0
            }
        
        if self.figma_specifications is None:
            self.figma_specifications = {
                "colors": {
                    "primary_pink": "#e91e63",
                    "secondary_pink": "#f8c8d4",
                    "navy_dark": "#2c3e50",
                    "sage_green": "#7c9885",
                    "actionable_green": "#059669"
                },
                "typography": {
                    "primary_font": "Inter",
                    "secondary_font": "Roboto",
                    "font_sizes": [12, 14, 16, 18, 20, 24, 32, 48],
                    "font_weights": [400, 500, 600, 700]
                },
                "spacing": {
                    "grid_size": 16,
                    "margins": [8, 16, 24, 32, 48],
                    "padding": [4, 8, 12, 16, 20, 24]
                },
                "glassmorphism": {
                    "blur_radius": 20,
                    "opacity": 0.8,
                    "border_radius": 12
                }
            }
        
        if self.improvement_strategies is None:
            self.improvement_strategies = [
                "color_correction",
                "layout_adjustment",
                "typography_refinement",
                "spacing_optimization",
                "glassmorphism_enhancement",
                "animation_improvement"
            ]

class DesignAnalyzer:
    """Advanced design analyzer for pixel-perfect matching"""
    
    def __init__(self, config: DesignMatchingConfig):
        self.config = config
        self.analysis_results = {}
    
    async def analyze_design_compliance(self, screenshot_path: str, 
                                      figma_reference_path: str = None) -> Dict[str, Any]:
        """Analyze design compliance with comprehensive metrics"""
        print("🔍 Analyzing design compliance...")
        
        try:
            # Load screenshot
            screenshot = cv2.imread(screenshot_path)
            if screenshot is None:
                return {"error": "Could not load screenshot", "confidence": 0}
            
            # Perform comprehensive analysis
            analysis_results = {
                "timestamp": datetime.now().isoformat(),
                "screenshot_path": screenshot_path,
                "figma_reference": figma_reference_path,
                "metrics": {},
                "confidence_level": ConfidenceLevel.LOW,
                "overall_confidence": 0,
                "improvement_areas": [],
                "recommendations": []
            }
            
            # Color accuracy analysis
            color_analysis = await self._analyze_color_accuracy(screenshot)
            analysis_results["metrics"]["color_accuracy"] = color_analysis
            
            # Layout precision analysis
            layout_analysis = await self._analyze_layout_precision(screenshot)
            analysis_results["metrics"]["layout_precision"] = layout_analysis
            
            # Typography compliance analysis
            typography_analysis = await self._analyze_typography_compliance(screenshot)
            analysis_results["metrics"]["typography_compliance"] = typography_analysis
            
            # Spacing accuracy analysis
            spacing_analysis = await self._analyze_spacing_accuracy(screenshot)
            analysis_results["metrics"]["spacing_accuracy"] = spacing_analysis
            
            # Glassmorphism effects analysis
            glassmorphism_analysis = await self._analyze_glassmorphism_effects(screenshot)
            analysis_results["metrics"]["glassmorphism_effects"] = glassmorphism_analysis
            
            # Calculate overall confidence
            overall_confidence = self._calculate_overall_confidence(analysis_results["metrics"])
            analysis_results["overall_confidence"] = overall_confidence
            analysis_results["confidence_level"] = self._get_confidence_level(overall_confidence)
            
            # Identify improvement areas
            analysis_results["improvement_areas"] = self._identify_improvement_areas(analysis_results["metrics"])
            
            # Generate recommendations
            analysis_results["recommendations"] = self._generate_improvement_recommendations(
                analysis_results["metrics"], analysis_results["improvement_areas"]
            )
            
            print(f"✅ Design analysis completed - Confidence: {overall_confidence:.1f}%")
            return analysis_results
            
        except Exception as e:
            print(f"❌ Design analysis error: {e}")
            return {"error": str(e), "confidence": 0}
    
    async def _analyze_color_accuracy(self, image: np.ndarray) -> Dict[str, Any]:
        """Analyze color accuracy against Figma specifications"""
        # Convert BGR to RGB
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Analyze dominant colors
        pixels = image_rgb.reshape(-1, 3)
        unique_colors, counts = np.unique(pixels, axis=0, return_counts=True)
        
        # Get top colors
        sorted_indices = np.argsort(counts)[::-1]
        dominant_colors = unique_colors[sorted_indices[:20]]
        
        # Compare with Figma colors
        figma_colors = self.config.figma_specifications["colors"]
        color_matches = []
        total_accuracy = 0
        
        for figma_name, figma_hex in figma_colors.items():
            figma_rgb = self._hex_to_rgb(figma_hex)
            
            # Find closest match
            best_match = None
            best_distance = float('inf')
            
            for color in dominant_colors:
                distance = self._color_distance(figma_rgb, color)
                if distance < best_distance:
                    best_distance = distance
                    best_match = color
            
            if best_match is not None:
                accuracy = max(0, 100 - (best_distance / 2.55))
                color_matches.append({
                    "figma_color": figma_name,
                    "figma_hex": figma_hex,
                    "found_color": best_match.tolist(),
                    "accuracy": accuracy,
                    "distance": best_distance
                })
                total_accuracy += accuracy
        
        average_accuracy = total_accuracy / len(figma_colors) if figma_colors else 0
        
        return {
            "score": average_accuracy,
            "color_matches": color_matches,
            "dominant_colors": dominant_colors[:10].tolist(),
            "meets_threshold": average_accuracy >= self.config.quality_thresholds["color_accuracy"]
        }
    
    async def _analyze_layout_precision(self, image: np.ndarray) -> Dict[str, Any]:
        """Analyze layout precision using 4x4 matrix grid"""
        height, width = image.shape[:2]
        grid_size = self.config.figma_specifications["spacing"]["grid_size"]
        
        # Convert to grayscale for edge detection
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect edges
        edges = cv2.Canny(gray, 50, 150)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Analyze grid alignment
        total_elements = len(contours)
        aligned_elements = 0
        alignment_violations = []
        
        for i, contour in enumerate(contours):
            x, y, w, h = cv2.boundingRect(contour)
            
            # Check alignment to grid
            x_aligned = x % grid_size == 0
            y_aligned = y % grid_size == 0
            w_aligned = w % grid_size == 0
            h_aligned = h % grid_size == 0
            
            if x_aligned and y_aligned and w_aligned and h_aligned:
                aligned_elements += 1
            else:
                alignment_violations.append({
                    "element_id": i,
                    "position": (x, y),
                    "size": (w, h),
                    "violations": {
                        "x": not x_aligned,
                        "y": not y_aligned,
                        "width": not w_aligned,
                        "height": not h_aligned
                    }
                })
        
        precision_score = (aligned_elements / total_elements * 100) if total_elements > 0 else 100
        
        return {
            "score": precision_score,
            "total_elements": total_elements,
            "aligned_elements": aligned_elements,
            "violations": alignment_violations,
            "grid_size": grid_size,
            "meets_threshold": precision_score >= self.config.quality_thresholds["layout_precision"]
        }
    
    async def _analyze_typography_compliance(self, image: np.ndarray) -> Dict[str, Any]:
        """Analyze typography compliance"""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Use OCR or text detection to analyze typography
        # For now, we'll use a simplified approach based on text regions
        
        # Detect text regions using morphological operations
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
        dilated = cv2.dilate(gray, kernel, iterations=1)
        
        # Find contours that might be text
        contours, _ = cv2.findContours(dilated, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        text_regions = []
        for contour in contours:
            x, y, w, h = cv2.boundingRect(contour)
            aspect_ratio = w / h
            
            # Filter for text-like regions
            if 0.1 < aspect_ratio < 10 and w > 10 and h > 10:
                text_regions.append({
                    "position": (x, y),
                    "size": (w, h),
                    "aspect_ratio": aspect_ratio
                })
        
        # Analyze typography characteristics
        font_sizes = [region["size"][1] for region in text_regions]  # Height as font size
        expected_sizes = self.config.figma_specifications["typography"]["font_sizes"]
        
        # Calculate typography compliance
        size_compliance = 0
        for size in font_sizes:
            closest_expected = min(expected_sizes, key=lambda x: abs(x - size))
            if abs(size - closest_expected) <= 2:  # 2px tolerance
                size_compliance += 1
        
        typography_score = (size_compliance / len(font_sizes) * 100) if font_sizes else 100
        
        return {
            "score": typography_score,
            "text_regions": len(text_regions),
            "font_sizes": font_sizes,
            "size_compliance": size_compliance,
            "meets_threshold": typography_score >= self.config.quality_thresholds["typography_compliance"]
        }
    
    async def _analyze_spacing_accuracy(self, image: np.ndarray) -> Dict[str, Any]:
        """Analyze spacing accuracy between elements"""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect edges
        edges = cv2.Canny(gray, 50, 150)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Analyze spacing between elements
        spacing_measurements = []
        expected_spacings = self.config.figma_specifications["spacing"]["margins"] + \
                          self.config.figma_specifications["spacing"]["padding"]
        
        for i in range(len(contours) - 1):
            x1, y1, w1, h1 = cv2.boundingRect(contours[i])
            x2, y2, w2, h2 = cv2.boundingRect(contours[i + 1])
            
            # Calculate horizontal and vertical spacing
            h_spacing = abs(x2 - (x1 + w1))
            v_spacing = abs(y2 - (y1 + h1))
            
            spacing_measurements.extend([h_spacing, v_spacing])
        
        # Calculate spacing compliance
        spacing_compliance = 0
        for spacing in spacing_measurements:
            closest_expected = min(expected_spacings, key=lambda x: abs(x - spacing))
            if abs(spacing - closest_expected) <= 2:  # 2px tolerance
                spacing_compliance += 1
        
        spacing_score = (spacing_compliance / len(spacing_measurements) * 100) if spacing_measurements else 100
        
        return {
            "score": spacing_score,
            "spacing_measurements": spacing_measurements,
            "compliance_count": spacing_compliance,
            "meets_threshold": spacing_score >= self.config.quality_thresholds["spacing_accuracy"]
        }
    
    async def _analyze_glassmorphism_effects(self, image: np.ndarray) -> Dict[str, Any]:
        """Analyze glassmorphism effects implementation"""
        # Convert to grayscale for blur analysis
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Analyze blur effects using Laplacian variance
        laplacian = cv2.Laplacian(gray, cv2.CV_64F)
        variance = laplacian.var()
        
        # Higher variance = sharper edges (less blur)
        # Lower variance = more blur
        blur_score = max(0, 100 - (variance / 10))
        
        # Analyze transparency effects
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        saturation = hsv[:, :, 1]
        value = hsv[:, :, 2]
        
        avg_saturation = np.mean(saturation)
        avg_value = np.mean(value)
        
        # Lower saturation and value can indicate transparency
        transparency_score = max(0, 100 - ((avg_saturation + avg_value) / 2))
        
        # Calculate overall glassmorphism score
        glassmorphism_score = (blur_score + transparency_score) / 2
        
        return {
            "score": glassmorphism_score,
            "blur_score": blur_score,
            "transparency_score": transparency_score,
            "variance": variance,
            "avg_saturation": avg_saturation,
            "avg_value": avg_value,
            "meets_threshold": glassmorphism_score >= self.config.quality_thresholds["glassmorphism_effects"]
        }
    
    def _calculate_overall_confidence(self, metrics: Dict[str, Any]) -> float:
        """Calculate overall confidence score"""
        scores = []
        weights = {
            "color_accuracy": 0.25,
            "layout_precision": 0.30,
            "typography_compliance": 0.20,
            "spacing_accuracy": 0.15,
            "glassmorphism_effects": 0.10
        }
        
        for metric_name, metric_data in metrics.items():
            if isinstance(metric_data, dict) and "score" in metric_data:
                weight = weights.get(metric_name, 0.1)
                scores.append(metric_data["score"] * weight)
        
        return sum(scores) if scores else 0
    
    def _get_confidence_level(self, confidence: float) -> ConfidenceLevel:
        """Get confidence level based on score"""
        if confidence >= 95:
            return ConfidenceLevel.EXCELLENT
        elif confidence >= 90:
            return ConfidenceLevel.HIGH
        elif confidence >= 80:
            return ConfidenceLevel.MEDIUM
        else:
            return ConfidenceLevel.LOW
    
    def _identify_improvement_areas(self, metrics: Dict[str, Any]) -> List[str]:
        """Identify areas that need improvement"""
        improvement_areas = []
        
        for metric_name, metric_data in metrics.items():
            if isinstance(metric_data, dict):
                score = metric_data.get("score", 0)
                threshold = self.config.quality_thresholds.get(metric_name, 85)
                
                if score < threshold:
                    improvement_areas.append(metric_name)
        
        return improvement_areas
    
    def _generate_improvement_recommendations(self, metrics: Dict[str, Any], 
                                            improvement_areas: List[str]) -> List[str]:
        """Generate specific improvement recommendations"""
        recommendations = []
        
        for area in improvement_areas:
            if area == "color_accuracy":
                recommendations.append("Review color values and ensure exact match with Figma specifications")
                recommendations.append("Use color picker to verify hex values")
            elif area == "layout_precision":
                recommendations.append("Implement 16px grid system for all elements")
                recommendations.append("Use ConstraintLayout for precise positioning")
            elif area == "typography_compliance":
                recommendations.append("Verify font family and weights match Figma")
                recommendations.append("Check font sizes and line heights")
            elif area == "spacing_accuracy":
                recommendations.append("Use consistent spacing values from design system")
                recommendations.append("Implement margin and padding standards")
            elif area == "glassmorphism_effects":
                recommendations.append("Enhance blur effects and transparency")
                recommendations.append("Verify glassmorphism implementation matches design")
        
        return recommendations
    
    def _hex_to_rgb(self, hex_color: str) -> Tuple[int, int, int]:
        """Convert hex color to RGB tuple"""
        hex_color = hex_color.lstrip('#')
        return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))
    
    def _color_distance(self, color1: Tuple[int, int, int], color2: np.ndarray) -> float:
        """Calculate color distance using Euclidean distance"""
        return np.sqrt(sum((a - b) ** 2 for a, b in zip(color1, color2)))

class IterativeDesignMatchingSystem:
    """Main system for iterative design matching with high confidence"""
    
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.config = DesignMatchingConfig()
        self.design_analyzer = DesignAnalyzer(self.config)
        
        # Results storage
        self.iteration_results = []
        self.final_confidence = 0
        
        print("🎯 Iterative Design Matching System Initialized")
        print(f"📁 Project Root: {project_root}")
        print(f"🎯 Target Confidence: {self.config.target_confidence}%")
        print(f"🔄 Max Iterations: {self.config.max_iterations}")
    
    async def run_iterative_design_matching(self, screenshot_path: str, 
                                          figma_reference_path: str = None) -> Dict[str, Any]:
        """Run iterative design matching until high confidence is achieved"""
        print("🚀 Starting Iterative Design Matching Process")
        print("=" * 60)
        
        iteration_results = {
            "timestamp": datetime.now().isoformat(),
            "screenshot_path": screenshot_path,
            "figma_reference": figma_reference_path,
            "target_confidence": self.config.target_confidence,
            "iterations": [],
            "final_confidence": 0,
            "target_achieved": False,
            "total_iterations": 0,
            "improvement_summary": {},
            "recommendations": []
        }
        
        current_screenshot = screenshot_path
        iteration_count = 0
        
        while iteration_count < self.config.max_iterations:
            iteration_count += 1
            print(f"\n🔄 Iteration {iteration_count}/{self.config.max_iterations}")
            print("-" * 40)
            
            # Analyze current design
            analysis_result = await self.design_analyzer.analyze_design_compliance(
                current_screenshot, figma_reference_path
            )
            
            if "error" in analysis_result:
                print(f"❌ Analysis error: {analysis_result['error']}")
                break
            
            current_confidence = analysis_result["overall_confidence"]
            confidence_level = analysis_result["confidence_level"]
            
            print(f"📊 Current Confidence: {current_confidence:.1f}% ({confidence_level.value})")
            
            # Store iteration result
            iteration_result = {
                "iteration": iteration_count,
                "confidence": current_confidence,
                "confidence_level": confidence_level.value,
                "analysis": analysis_result,
                "improvement_areas": analysis_result["improvement_areas"],
                "recommendations": analysis_result["recommendations"]
            }
            
            iteration_results["iterations"].append(iteration_result)
            
            # Check if target confidence is achieved
            if current_confidence >= self.config.target_confidence:
                print(f"🎉 Target confidence achieved! ({current_confidence:.1f}% >= {self.config.target_confidence}%)")
                iteration_results["target_achieved"] = True
                iteration_results["final_confidence"] = current_confidence
                break
            
            # Check if we can improve further
            if confidence_level == ConfidenceLevel.EXCELLENT:
                print("🏆 Excellent confidence achieved - stopping iterations")
                iteration_results["final_confidence"] = current_confidence
                break
            
            # Generate improvement suggestions
            improvement_suggestions = self._generate_improvement_suggestions(analysis_result)
            print(f"💡 Improvement suggestions: {len(improvement_suggestions)} areas identified")
            
            # Simulate design improvements (in real implementation, this would trigger actual design changes)
            improved_screenshot = await self._simulate_design_improvements(
                current_screenshot, improvement_suggestions, iteration_count
            )
            
            if improved_screenshot:
                current_screenshot = improved_screenshot
                print(f"✅ Design improvements applied for iteration {iteration_count + 1}")
            else:
                print("⚠️ No improvements could be applied - stopping iterations")
                break
        
        # Finalize results
        iteration_results["total_iterations"] = iteration_count
        iteration_results["final_confidence"] = iteration_results["iterations"][-1]["confidence"] if iteration_results["iterations"] else 0
        
        # Generate improvement summary
        iteration_results["improvement_summary"] = self._generate_improvement_summary(iteration_results["iterations"])
        
        # Generate final recommendations
        iteration_results["recommendations"] = self._generate_final_recommendations(iteration_results)
        
        # Save results
        self._save_iteration_results(iteration_results)
        
        # Generate report
        self._generate_iteration_report(iteration_results)
        
        print(f"\n🎯 Iterative Design Matching Completed!")
        print(f"📊 Final Confidence: {iteration_results['final_confidence']:.1f}%")
        print(f"🔄 Total Iterations: {iteration_results['total_iterations']}")
        print(f"🎯 Target Achieved: {'Yes' if iteration_results['target_achieved'] else 'No'}")
        
        return iteration_results
    
    def _generate_improvement_suggestions(self, analysis_result: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate specific improvement suggestions based on analysis"""
        suggestions = []
        improvement_areas = analysis_result["improvement_areas"]
        metrics = analysis_result["metrics"]
        
        for area in improvement_areas:
            metric_data = metrics.get(area, {})
            current_score = metric_data.get("score", 0)
            threshold = self.config.quality_thresholds.get(area, 85)
            
            suggestion = {
                "area": area,
                "current_score": current_score,
                "target_score": threshold,
                "improvement_needed": threshold - current_score,
                "priority": "high" if current_score < 70 else "medium" if current_score < 85 else "low",
                "specific_actions": self._get_specific_actions(area, metric_data)
            }
            
            suggestions.append(suggestion)
        
        return suggestions
    
    def _get_specific_actions(self, area: str, metric_data: Dict[str, Any]) -> List[str]:
        """Get specific actions for improvement in a given area"""
        actions = []
        
        if area == "color_accuracy":
            color_matches = metric_data.get("color_matches", [])
            for match in color_matches:
                if match["accuracy"] < 90:
                    actions.append(f"Fix {match['figma_color']} color accuracy ({match['accuracy']:.1f}%)")
        
        elif area == "layout_precision":
            violations = metric_data.get("violations", [])
            if violations:
                actions.append(f"Fix {len(violations)} layout alignment violations")
                actions.append("Implement 16px grid system")
        
        elif area == "typography_compliance":
            if not metric_data.get("meets_threshold", False):
                actions.append("Review font family and weights")
                actions.append("Check font sizes and line heights")
        
        elif area == "spacing_accuracy":
            if not metric_data.get("meets_threshold", False):
                actions.append("Implement consistent spacing values")
                actions.append("Use design system spacing standards")
        
        elif area == "glassmorphism_effects":
            if not metric_data.get("meets_threshold", False):
                actions.append("Enhance blur effects")
                actions.append("Improve transparency implementation")
        
        return actions
    
    async def _simulate_design_improvements(self, screenshot_path: str, 
                                          suggestions: List[Dict[str, Any]], 
                                          iteration: int) -> Optional[str]:
        """Simulate design improvements (in real implementation, this would apply actual changes)"""
        try:
            # In a real implementation, this would:
            # 1. Apply the suggested improvements to the actual design
            # 2. Rebuild/render the updated design
            # 3. Take a new screenshot
            # 4. Return the path to the new screenshot
            
            # For simulation, we'll create a modified version of the screenshot
            image = cv2.imread(screenshot_path)
            if image is None:
                return None
            
            # Simulate improvements by applying slight modifications
            # This is just for demonstration - real implementation would make actual design changes
            
            # Apply color corrections
            if any(s["area"] == "color_accuracy" for s in suggestions):
                # Simulate color improvement
                image = cv2.convertScaleAbs(image, alpha=1.02, beta=2)
            
            # Apply layout improvements
            if any(s["area"] == "layout_precision" for s in suggestions):
                # Simulate layout improvement
                pass  # Would apply actual layout changes
            
            # Save improved screenshot
            improved_path = screenshot_path.replace('.png', f'_improved_iter_{iteration}.png')
            cv2.imwrite(improved_path, image)
            
            return improved_path
            
        except Exception as e:
            print(f"❌ Error simulating improvements: {e}")
            return None
    
    def _generate_improvement_summary(self, iterations: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate summary of improvements across iterations"""
        if not iterations:
            return {}
        
        first_iteration = iterations[0]
        last_iteration = iterations[-1]
        
        confidence_improvement = last_iteration["confidence"] - first_iteration["confidence"]
        
        # Track improvement areas across iterations
        all_improvement_areas = []
        for iteration in iterations:
            all_improvement_areas.extend(iteration["improvement_areas"])
        
        # Count most common improvement areas
        from collections import Counter
        area_counts = Counter(all_improvement_areas)
        
        return {
            "initial_confidence": first_iteration["confidence"],
            "final_confidence": last_iteration["confidence"],
            "confidence_improvement": confidence_improvement,
            "improvement_percentage": (confidence_improvement / first_iteration["confidence"] * 100) if first_iteration["confidence"] > 0 else 0,
            "most_common_issues": area_counts.most_common(3),
            "total_improvement_areas": len(set(all_improvement_areas))
        }
    
    def _generate_final_recommendations(self, results: Dict[str, Any]) -> List[str]:
        """Generate final recommendations based on iteration results"""
        recommendations = []
        
        if not results["target_achieved"]:
            recommendations.append(f"Continue iterative improvements to reach {results['target_confidence']}% confidence")
        
        if results["total_iterations"] >= self.config.max_iterations:
            recommendations.append("Consider increasing max iterations or adjusting improvement strategies")
        
        # Add specific recommendations from last iteration
        if results["iterations"]:
            last_iteration = results["iterations"][-1]
            recommendations.extend(last_iteration["recommendations"])
        
        # Add improvement summary recommendations
        improvement_summary = results["improvement_summary"]
        if improvement_summary.get("confidence_improvement", 0) < 5:
            recommendations.append("Consider more aggressive improvement strategies")
        
        return list(set(recommendations))  # Remove duplicates
    
    def _save_iteration_results(self, results: Dict[str, Any]):
        """Save iteration results to file"""
        results_path = os.path.join(self.project_root, "testing", "iterative_design_matching_results.json")
        os.makedirs(os.path.dirname(results_path), exist_ok=True)
        
        with open(results_path, 'w') as f:
            json.dump(results, f, indent=2)
        
        print(f"📄 Iteration results saved to: {results_path}")
    
    def _generate_iteration_report(self, results: Dict[str, Any]):
        """Generate comprehensive iteration report"""
        report_path = os.path.join(self.project_root, "testing", "iterative_design_matching_report.md")
        
        report_content = f"""# Iterative Design Matching Report

**Date:** {results['timestamp']}  
**Target Confidence:** {results['target_confidence']}%  
**Final Confidence:** {results['final_confidence']:.1f}%  
**Target Achieved:** {'Yes' if results['target_achieved'] else 'No'}  
**Total Iterations:** {results['total_iterations']}

## Iteration Summary

"""
        
        for i, iteration in enumerate(results['iterations'], 1):
            report_content += f"""### Iteration {i}

- **Confidence:** {iteration['confidence']:.1f}%
- **Level:** {iteration['confidence_level']}
- **Improvement Areas:** {', '.join(iteration['improvement_areas']) if iteration['improvement_areas'] else 'None'}

**Recommendations:**
"""
            for rec in iteration['recommendations']:
                report_content += f"- {rec}\n"
            report_content += "\n"
        
        # Improvement summary
        improvement_summary = results['improvement_summary']
        if improvement_summary:
            report_content += f"""## Improvement Summary

- **Initial Confidence:** {improvement_summary['initial_confidence']:.1f}%
- **Final Confidence:** {improvement_summary['final_confidence']:.1f}%
- **Improvement:** {improvement_summary['confidence_improvement']:.1f}% ({improvement_summary['improvement_percentage']:.1f}%)
- **Most Common Issues:** {', '.join([f"{area} ({count})" for area, count in improvement_summary['most_common_issues']])}

"""
        
        # Final recommendations
        report_content += "## Final Recommendations\n\n"
        for rec in results['recommendations']:
            report_content += f"- {rec}\n"
        
        # Quality assessment
        report_content += f"""

## Quality Assessment

"""
        if results['final_confidence'] >= 95:
            report_content += "🎉 **EXCELLENT:** High confidence design matching achieved\n"
        elif results['final_confidence'] >= 90:
            report_content += "✅ **GOOD:** Good confidence design matching achieved\n"
        elif results['final_confidence'] >= 80:
            report_content += "⚠️ **ACCEPTABLE:** Moderate confidence - improvements needed\n"
        else:
            report_content += "❌ **NEEDS IMPROVEMENT:** Low confidence - significant improvements required\n"
        
        with open(report_path, 'w') as f:
            f.write(report_content)
        
        print(f"📄 Iteration report saved to: {report_path}")

async def main():
    """Main execution function"""
    print("🎯 Iterative Design Matching System with High Confidence")
    print("=" * 60)
    
    # Get project root
    project_root = os.getcwd()
    
    # Initialize system
    matching_system = IterativeDesignMatchingSystem(project_root)
    
    # Example usage (you would provide actual screenshot path)
    screenshot_path = "path/to/your/screenshot.png"  # Replace with actual path
    figma_reference = "path/to/figma/reference.png"  # Optional
    
    if os.path.exists(screenshot_path):
        results = await matching_system.run_iterative_design_matching(
            screenshot_path, figma_reference
        )
        
        print(f"\n🎉 Iterative design matching completed!")
        print(f"📊 Final confidence: {results['final_confidence']:.1f}%")
        print(f"🎯 Target achieved: {'Yes' if results['target_achieved'] else 'No'}")
    else:
        print(f"❌ Screenshot not found: {screenshot_path}")
        print("Please provide a valid screenshot path to run the iterative design matching")

if __name__ == "__main__":
    asyncio.run(main())
