#!/usr/bin/env python3
"""
Comprehensive UI Comparison Tester for BrainSpark Android App
Tests real app navigation, UI elements, button sizes, and background colors
Compares against expected design specifications
"""

import subprocess
import json
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Dict, List, Tuple, Optional
import re

class ComprehensiveUIComparisonTester:
    def __init__(self):
        self.vivo_device_id = "adb-10BEAG2THF003DD-Z0kION._adb-tls-connect._tcp"  # Actual Vivo device ID
        self.app_package = "com.brainspark.platform.debug"
        self.main_activity = "com.brainspark.platform.app.MainActivity"
        self.test_results = {
            "timestamp": datetime.now().isoformat(),
            "device": self.vivo_device_id,
            "app_package": self.app_package,
            "navigation_tests": {},
            "ui_comparison": {},
            "button_analysis": {},
            "color_analysis": {},
            "overall_score": 0,
            "issues_found": []
        }
        
        # Expected design specifications
        self.expected_design = {
            "colors": {
                "primary": "#6366F1",  # Indigo
                "secondary": "#8B5CF6",  # Purple
                "accent": "#06B6D4",  # Cyan
                "background": "#F8F9FA",  # Light gray
                "surface": "#FFFFFF",  # White
                "on_surface": "#1F2937",  # Dark gray
                "bamboo": "#10B981",  # Green
                "gold": "#F59E0B"  # Amber
            },
            "button_sizes": {
                "large": {"width": 200, "height": 48},
                "medium": {"width": 120, "height": 40},
                "small": {"width": 80, "height": 32}
            },
            "spacing": {
                "xs": 4,
                "sm": 8,
                "md": 16,
                "lg": 24,
                "xl": 32
            },
            "navigation_screens": [
                "home", "knowledge", "bookmarks", "actionables", "learning"
            ]
        }

    def run_comprehensive_test(self):
        """Run comprehensive UI comparison testing"""
        print("🔍 COMPREHENSIVE UI COMPARISON TESTER")
        print("=" * 50)
        
        try:
            # 1. Test app launch and navigation
            self._test_app_launch_and_navigation()
            
            # 2. Test each screen's UI elements
            self._test_all_screens_ui()
            
            # 3. Compare button sizes and colors
            self._analyze_buttons_and_colors()
            
            # 4. Test background colors and gradients
            self._analyze_background_colors()
            
            # 5. Generate comprehensive report
            self._generate_comprehensive_report()
            
        except Exception as e:
            print(f"❌ Test failed: {e}")
            self.test_results["error"] = str(e)

    def _test_app_launch_and_navigation(self):
        """Test app launch and navigation through all screens"""
        print("\n📱 Testing App Launch and Navigation...")
        
        # Launch app
        launch_result = subprocess.run(
            ['adb', '-s', self.vivo_device_id, 'shell', 'am', 'start', '-n', 
             f'{self.app_package}/{self.main_activity}'],
            capture_output=True, text=True, timeout=10
        )
        
        if launch_result.returncode != 0:
            raise Exception(f"App launch failed: {launch_result.stderr}")
        
        time.sleep(3)  # Wait for app to load
        
        # Test navigation to each screen
        navigation_tests = {}
        for screen in self.expected_design["navigation_screens"]:
            print(f"  🧭 Testing navigation to: {screen}")
            
            # Get UI dump before navigation
            ui_before = self._get_ui_dump()
            
            # Navigate to screen (this would need actual navigation logic)
            navigation_result = self._navigate_to_screen(screen)
            
            # Get UI dump after navigation
            time.sleep(2)
            ui_after = self._get_ui_dump()
            
            navigation_tests[screen] = {
                "success": navigation_result,
                "ui_elements_before": len(ui_before.findall(".//node")),
                "ui_elements_after": len(ui_after.findall(".//node")),
                "screen_loaded": self._verify_screen_loaded(screen, ui_after)
            }
        
        self.test_results["navigation_tests"] = navigation_tests

    def _test_all_screens_ui(self):
        """Test UI elements on all screens"""
        print("\n🎨 Testing UI Elements on All Screens...")
        
        ui_comparison = {}
        
        for screen in self.expected_design["navigation_screens"]:
            print(f"  📊 Analyzing UI for: {screen}")
            
            # Get UI dump for current screen
            ui_dump = self._get_ui_dump()
            
            # Analyze UI elements
            ui_analysis = self._analyze_ui_elements(ui_dump, screen)
            ui_comparison[screen] = ui_analysis
        
        self.test_results["ui_comparison"] = ui_comparison

    def _analyze_buttons_and_colors(self):
        """Analyze button sizes and colors"""
        print("\n🔘 Analyzing Button Sizes and Colors...")
        
        ui_dump = self._get_ui_dump()
        button_analysis = {
            "buttons_found": [],
            "size_comparison": {},
            "color_comparison": {},
            "issues": []
        }
        
        # Find all clickable elements (buttons)
        buttons = ui_dump.findall(".//node[@clickable='true']")
        
        for button in buttons:
            button_info = {
                "text": button.get("text", ""),
                "bounds": button.get("bounds", ""),
                "class": button.get("class", ""),
                "content_desc": button.get("content-desc", "")
            }
            
            # Parse bounds to get size
            if button_info["bounds"]:
                size = self._parse_bounds_to_size(button_info["bounds"])
                if size:
                    button_info["width"] = size[0]
                    button_info["height"] = size[1]
                    
                    # Compare with expected sizes
                    size_category = self._categorize_button_size(size)
                    expected_size = self.expected_design["button_sizes"].get(size_category, {})
                    
                    if expected_size:
                        width_match = abs(size[0] - expected_size["width"]) <= 10
                        height_match = abs(size[1] - expected_size["height"]) <= 5
                        
                        if not width_match or not height_match:
                            button_analysis["issues"].append({
                                "button": button_info["text"],
                                "actual_size": size,
                                "expected_size": expected_size,
                                "category": size_category
                            })
            
            button_analysis["buttons_found"].append(button_info)
        
        self.test_results["button_analysis"] = button_analysis

    def _analyze_background_colors(self):
        """Analyze background colors and gradients"""
        print("\n🎨 Analyzing Background Colors...")
        
        ui_dump = self._get_ui_dump()
        color_analysis = {
            "background_colors_found": [],
            "color_matches": {},
            "gradient_detection": {},
            "issues": []
        }
        
        # Look for background-related elements
        background_elements = ui_dump.findall(".//node[@class='android.view.View']")
        
        for element in background_elements:
            # This is a simplified analysis - real color detection would need screenshot analysis
            element_info = {
                "bounds": element.get("bounds", ""),
                "class": element.get("class", ""),
                "resource_id": element.get("resource-id", "")
            }
            
            # Check if element has background color properties
            if "background" in element_info["resource_id"].lower():
                color_analysis["background_colors_found"].append(element_info)
        
        # Compare with expected colors
        for expected_color_name, expected_color_value in self.expected_design["colors"].items():
            # This would need actual color detection from screenshots
            color_analysis["color_matches"][expected_color_name] = {
                "expected": expected_color_value,
                "found": False,  # Would be determined by screenshot analysis
                "match_percentage": 0
            }
        
        self.test_results["color_analysis"] = color_analysis

    def _navigate_to_screen(self, screen: str) -> bool:
        """Navigate to a specific screen"""
        try:
            # This would need actual navigation logic based on the app's navigation system
            # For now, we'll simulate navigation
            
            if screen == "knowledge":
                # Tap on "Get Started" button or Knowledge tab
                return self._tap_element_by_text("Get Started") or self._tap_element_by_text("Knowledge")
            elif screen == "bookmarks":
                return self._tap_element_by_text("Bookmark") or self._tap_element_by_text("Bookmarks")
            elif screen == "actionables":
                return self._tap_element_by_text("Task") or self._tap_element_by_text("Tasks")
            elif screen == "learning":
                return self._tap_element_by_text("Learning") or self._tap_element_by_text("Learning Paths")
            elif screen == "home":
                return self._tap_element_by_text("Home")
            
            return False
        except Exception as e:
            print(f"    ❌ Navigation to {screen} failed: {e}")
            return False

    def _tap_element_by_text(self, text: str) -> bool:
        """Tap on element by text"""
        try:
            # Get UI dump to find element
            ui_dump = self._get_ui_dump()
            
            # Find element with matching text
            for node in ui_dump.findall(".//node"):
                if node.get("text") == text and node.get("clickable") == "true":
                    bounds = node.get("bounds")
                    if bounds:
                        # Parse bounds and tap
                        coords = self._parse_bounds_to_coords(bounds)
                        if coords:
                            subprocess.run([
                                'adb', '-s', self.vivo_device_id, 'shell', 'input', 'tap',
                                str(coords[0]), str(coords[1])
                            ], timeout=5)
                            time.sleep(1)
                            return True
            
            return False
        except Exception as e:
            print(f"    ❌ Tap failed for text '{text}': {e}")
            return False

    def _get_ui_dump(self) -> ET.Element:
        """Get UI hierarchy dump"""
        try:
            result = subprocess.run([
                'adb', '-s', self.vivo_device_id, 'shell', 'uiautomator', 'dump'
            ], capture_output=True, text=True, timeout=10)
            
            if result.returncode == 0:
                # Pull the dump file
                subprocess.run([
                    'adb', '-s', self.vivo_device_id, 'pull', '/sdcard/window_dump.xml', 'ui_dump.xml'
                ], timeout=10)
                
                # Parse XML
                tree = ET.parse('ui_dump.xml')
                return tree.getroot()
            else:
                raise Exception(f"UI dump failed: {result.stderr}")
        except Exception as e:
            print(f"    ❌ UI dump failed: {e}")
            return ET.Element("root")

    def _analyze_ui_elements(self, ui_dump: ET.Element, screen: str) -> Dict:
        """Analyze UI elements for a specific screen"""
        analysis = {
            "total_elements": 0,
            "clickable_elements": 0,
            "text_elements": 0,
            "expected_elements": [],
            "missing_elements": [],
            "unexpected_elements": []
        }
        
        # Count elements
        all_nodes = ui_dump.findall(".//node")
        analysis["total_elements"] = len(all_nodes)
        
        clickable_nodes = ui_dump.findall(".//node[@clickable='true']")
        analysis["clickable_elements"] = len(clickable_nodes)
        
        text_nodes = ui_dump.findall(".//node[@text!='']")
        analysis["text_elements"] = len(text_nodes)
        
        # Define expected elements for each screen
        expected_elements = {
            "home": ["Get Started", "Quick Actions", "Features", "Bookmark", "Note", "Task", "Share"],
            "knowledge": ["Knowledge Hub", "Search", "Collections", "AI Chat"],
            "bookmarks": ["Bookmarks", "Add Bookmark", "Search"],
            "actionables": ["Tasks", "Add Task", "Complete", "Pending"],
            "learning": ["Learning Paths", "Progress", "Courses"]
        }
        
        if screen in expected_elements:
            analysis["expected_elements"] = expected_elements[screen]
            
            # Check which expected elements are present
            present_elements = []
            for node in all_nodes:
                text = node.get("text", "")
                if text in expected_elements[screen]:
                    present_elements.append(text)
            
            analysis["missing_elements"] = [
                elem for elem in expected_elements[screen] 
                if elem not in present_elements
            ]
        
        return analysis

    def _verify_screen_loaded(self, screen: str, ui_dump: ET.Element) -> bool:
        """Verify that the expected screen has loaded"""
        screen_indicators = {
            "home": ["Brain Spark", "Welcome to Brain Spark", "Get Started"],
            "knowledge": ["Knowledge Hub", "AI Chat", "Smart Collections"],
            "bookmarks": ["Bookmarks", "Add Bookmark"],
            "actionables": ["Tasks", "Actionables", "Add Task"],
            "learning": ["Learning Paths", "Progress", "Courses"]
        }
        
        if screen in screen_indicators:
            for node in ui_dump.findall(".//node"):
                text = node.get("text", "")
                if any(indicator in text for indicator in screen_indicators[screen]):
                    return True
        
        return False

    def _parse_bounds_to_size(self, bounds: str) -> Optional[Tuple[int, int]]:
        """Parse bounds string to get width and height"""
        try:
            # Format: "[left,top][right,bottom]"
            match = re.match(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', bounds)
            if match:
                left, top, right, bottom = map(int, match.groups())
                width = right - left
                height = bottom - top
                return (width, height)
        except Exception:
            pass
        return None

    def _parse_bounds_to_coords(self, bounds: str) -> Optional[Tuple[int, int]]:
        """Parse bounds string to get center coordinates"""
        try:
            match = re.match(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', bounds)
            if match:
                left, top, right, bottom = map(int, match.groups())
                center_x = (left + right) // 2
                center_y = (top + bottom) // 2
                return (center_x, center_y)
        except Exception:
            pass
        return None

    def _categorize_button_size(self, size: Tuple[int, int]) -> str:
        """Categorize button size"""
        width, height = size
        
        if width >= 180 and height >= 44:
            return "large"
        elif width >= 100 and height >= 36:
            return "medium"
        else:
            return "small"

    def _generate_comprehensive_report(self):
        """Generate comprehensive test report"""
        print("\n📊 Generating Comprehensive Report...")
        
        # Calculate overall score
        total_tests = 0
        passed_tests = 0
        
        # Navigation tests
        for screen, result in self.test_results["navigation_tests"].items():
            total_tests += 1
            if result["success"] and result["screen_loaded"]:
                passed_tests += 1
        
        # UI comparison tests
        for screen, analysis in self.test_results["ui_comparison"].items():
            total_tests += 1
            if len(analysis["missing_elements"]) == 0:
                passed_tests += 1
        
        # Button analysis
        if self.test_results["button_analysis"]["buttons_found"]:
            total_tests += 1
            if len(self.test_results["button_analysis"]["issues"]) == 0:
                passed_tests += 1
        
        # Calculate overall score
        if total_tests > 0:
            self.test_results["overall_score"] = (passed_tests / total_tests) * 100
        
        # Identify major issues
        issues = []
        
        # Check navigation issues
        for screen, result in self.test_results["navigation_tests"].items():
            if not result["success"]:
                issues.append(f"Navigation to {screen} failed")
            elif not result["screen_loaded"]:
                issues.append(f"Screen {screen} did not load properly")
        
        # Check UI issues
        for screen, analysis in self.test_results["ui_comparison"].items():
            if analysis["missing_elements"]:
                issues.append(f"Missing elements on {screen}: {', '.join(analysis['missing_elements'])}")
        
        # Check button issues
        if self.test_results["button_analysis"]["issues"]:
            issues.append(f"Button size issues: {len(self.test_results['button_analysis']['issues'])} buttons with incorrect sizes")
        
        self.test_results["issues_found"] = issues
        
        # Save results
        with open('testing/comprehensive_ui_comparison_results.json', 'w') as f:
            json.dump(self.test_results, f, indent=2)
        
        # Print summary
        print(f"\n🎯 COMPREHENSIVE UI COMPARISON RESULTS")
        print("=" * 50)
        print(f"📊 Overall Score: {self.test_results['overall_score']:.1f}%")
        print(f"🧭 Navigation Tests: {len(self.test_results['navigation_tests'])} screens tested")
        print(f"🎨 UI Analysis: {len(self.test_results['ui_comparison'])} screens analyzed")
        print(f"🔘 Buttons Found: {len(self.test_results['button_analysis']['buttons_found'])}")
        print(f"❌ Issues Found: {len(issues)}")
        
        if issues:
            print("\n🚨 MAJOR ISSUES DETECTED:")
            for issue in issues:
                print(f"  • {issue}")
        
        print(f"\n📄 Detailed results saved to: testing/comprehensive_ui_comparison_results.json")

def main():
    """Main function"""
    tester = ComprehensiveUIComparisonTester()
    tester.run_comprehensive_test()

if __name__ == "__main__":
    main()
