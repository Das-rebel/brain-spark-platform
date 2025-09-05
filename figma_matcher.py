#!/usr/bin/env python3
"""
Figma Matcher
Handles Figma screenshot scraping and comparison with app screenshots
"""

import cv2
import numpy as np
from PIL import Image
import subprocess
import json
import os
from typing import Dict, Optional, Tuple

class FigmaMatcher:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.figma_refs_dir = os.path.join(project_root, "testing/figma_refs")
        self.screenshots_dir = os.path.join(project_root, "testing/screenshots")
        os.makedirs(self.figma_refs_dir, exist_ok=True)
        os.makedirs(self.screenshots_dir, exist_ok=True)
        
    def scrape_figma_refs(self):
        """Scrape reference screenshots from Figma"""
        try:
            # Run existing figma_scraper.mjs
            subprocess.run([
                'node', 'figma_scraper.mjs',
                '--output', self.figma_refs_dir
            ], timeout=60)
            return True
        except Exception as e:
            print(f"❌ Figma scraping failed: {e}")
            return False
            
    def capture_app_screenshot(self, device_id: str, screen_name: str) -> bool:
        """Capture screenshot from app"""
        try:
            # Take screenshot
            subprocess.run([
                'adb', '-s', device_id, 'shell', 'screencap',
                f'/sdcard/{screen_name}.png'
            ], timeout=10)
            
            # Pull to local
            subprocess.run([
                'adb', '-s', device_id, 'pull',
                f'/sdcard/{screen_name}.png',
                os.path.join(self.screenshots_dir, f"{screen_name}_app.png")
            ], timeout=10)
            
            return True
        except Exception as e:
            print(f"❌ Screenshot failed for {screen_name}: {e}")
            return False
            
    def compare_screenshots(self, screen_name: str) -> Tuple[float, Dict[str, float]]:
        """Compare app screenshot with Figma reference"""
        try:
            # Load images
            app_path = os.path.join(self.screenshots_dir, f"{screen_name}_app.png")
            ref_path = os.path.join(self.figma_refs_dir, f"{screen_name}.png")
            
            app_img = cv2.imread(app_path)
            ref_img = cv2.imread(ref_path)
            
            if app_img is None or ref_img is None:
                print(f"⚠️ Missing screenshot for {screen_name}")
                return 0.0, {}
                
            # Resize reference to match app
            ref_img = cv2.resize(ref_img, (app_img.shape[1], app_img.shape[0]))
            
            # Overall diff
            diff = cv2.absdiff(app_img, ref_img)
            overall_score = 1 - (np.sum(diff) / (diff.size * 255))
            
            # Component-specific scores
            scores = {
                "layout": self._compare_layout(app_img, ref_img),
                "colors": self._compare_colors(app_img, ref_img),
                "buttons": self._compare_buttons(app_img, ref_img)
            }
            
            return overall_score * 100, scores
            
        except Exception as e:
            print(f"❌ Comparison failed for {screen_name}: {e}")
            return 0.0, {}
            
    def _compare_layout(self, app_img: np.ndarray, ref_img: np.ndarray) -> float:
        """Compare structural similarity"""
        try:
            # Convert to grayscale
            app_gray = cv2.cvtColor(app_img, cv2.COLOR_BGR2GRAY)
            ref_gray = cv2.cvtColor(ref_img, cv2.COLOR_BGR2GRAY)
            
            # Compare edges
            app_edges = cv2.Canny(app_gray, 100, 200)
            ref_edges = cv2.Canny(ref_gray, 100, 200)
            
            diff = cv2.absdiff(app_edges, ref_edges)
            score = 1 - (np.sum(diff) / (diff.size * 255))
            
            return score * 100
        except Exception:
            return 0.0
            
    def _compare_colors(self, app_img: np.ndarray, ref_img: np.ndarray) -> float:
        """Compare color histograms"""
        try:
            # Calculate histograms
            app_hist = cv2.calcHist([app_img], [0,1,2], None, [8,8,8], [0,256,0,256,0,256])
            ref_hist = cv2.calcHist([ref_img], [0,1,2], None, [8,8,8], [0,256,0,256,0,256])
            
            # Normalize
            cv2.normalize(app_hist, app_hist)
            cv2.normalize(ref_hist, ref_hist)
            
            # Compare
            score = cv2.compareHist(app_hist, ref_hist, cv2.HISTCMP_CORREL)
            return max(0, score * 100)
        except Exception:
            return 0.0
            
    def _compare_buttons(self, app_img: np.ndarray, ref_img: np.ndarray) -> float:
        """Compare button regions"""
        try:
            # Convert to HSV
            app_hsv = cv2.cvtColor(app_img, cv2.COLOR_BGR2HSV)
            ref_hsv = cv2.cvtColor(ref_img, cv2.COLOR_BGR2HSV)
            
            # Create button mask (assuming buttons are colored differently)
            app_mask = cv2.inRange(app_hsv, (0,50,50), (180,255,255))
            ref_mask = cv2.inRange(ref_hsv, (0,50,50), (180,255,255))
            
            # Compare masks
            diff = cv2.absdiff(app_mask, ref_mask)
            score = 1 - (np.sum(diff) / (diff.size * 255))
            
            return score * 100
        except Exception:
            return 0.0
