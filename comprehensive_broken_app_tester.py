#!/usr/bin/env python3
"""
Comprehensive Broken App Tester
Tests the current broken BrainSpark app and provides detailed analysis
of what's working, what's broken, and what needs to be fixed
"""

import subprocess
import json
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Dict, List, Tuple, Optional
import re

class ComprehensiveBrokenAppTester:
    def __init__(self):
        self.vivo_device_id = "adb-10BEAG2THF003DD-Z0kION._adb-tls-connect._tcp"
        self.app_package = "com.brainspark.platform.debug"
        self.main_activity = "com.brainspark.platform.app.MainActivity"
        self.test_results = {
            "timestamp": datetime.now().isoformat(),
            "device": self.vivo_device_id,
            "app_package": self.app_package,
            "app_status": "BROKEN - 80% functionality gap",
            "working_features": [],
            "broken_features": [],
            "ui_analysis": {},
            "navigation_analysis": {},
            "button_analysis": {},
            "color_analysis": {},
            "recommendations": [],
            "overall_score": 0
        }

    def run_comprehensive_broken_app_test(self):
        """Run comprehensive testing on the broken app"""
        print("🔍 COMPREHENSIVE BROKEN APP TESTER")
        print("=" * 50)
        print("🎯 Testing the current broken BrainSpark app")
        print("📊 Analyzing what works, what's broken, and what needs fixing")
        print()
        
        try:
            # 1. Test app launch
            self._test_app_launch()
            
            # 2. Analyze current UI state
            self._analyze_current_ui_state()
            
            # 3. Test navigation functionality
            self._test_navigation_functionality()
            
            # 4. Test button interactions
            self._test_button_interactions()
            
            # 5. Analyze colors and design
            self._analyze_colors_and_design()
            
            # 6. Generate comprehensive analysis
            self._generate_comprehensive_analysis()
            
        except Exception as e:
            print(f"❌ Test failed: {e}")
            self.test_results["error"] = str(e)

    def _test_app_launch(self):
        """Test app launch"""
        print("📱 Testing App Launch...")
        
        try:
            # Launch app
            launch_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'am', 'start', '-n', 
                 f'{self.app_package}/{self.main_activity}'],
                capture_output=True, text=True, timeout=10
            )
            
            if launch_result.returncode == 0:
                print("  ✅ App launched successfully")
                self.test_results["working_features"].append("App Launch")
                time.sleep(3)  # Wait for app to load
            else:
                print(f"  ❌ App launch failed: {launch_result.stderr}")
                self.test_results["broken_features"].append("App Launch")
                raise Exception("App launch failed")
                
        except Exception as e:
            print(f"  ❌ App launch error: {e}")
            self.test_results["broken_features"].append("App Launch")

    def _analyze_current_ui_state(self):
        """Analyze current UI state"""
        print("\n🎨 Analyzing Current UI State...")
        
        try:
            # Get UI dump
            ui_dump = self._get_ui_dump()
            
            # Analyze UI elements
            ui_analysis = {
                "total_elements": len(ui_dump.findall(".//node")),
                "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']")),
                "text_elements": len(ui_dump.findall(".//node[@text!='']")),
                "visible_elements": len(ui_dump.findall(".//node[@visible-to-user='true']")),
                "elements_by_class": {},
                "text_content": [],
                "clickable_content": []
            }
            
            # Analyze elements by class
            for node in ui_dump.findall(".//node"):
                class_name = node.get("class", "unknown")
                if class_name not in ui_analysis["elements_by_class"]:
                    ui_analysis["elements_by_class"][class_name] = 0
                ui_analysis["elements_by_class"][class_name] += 1
            
            # Collect text content
            for node in ui_dump.findall(".//node[@text!='']"):
                text = node.get("text", "")
                if text.strip():
                    ui_analysis["text_content"].append({
                        "text": text,
                        "bounds": node.get("bounds", ""),
                        "class": node.get("class", "")
                    })
            
            # Collect clickable content
            for node in ui_dump.findall(".//node[@clickable='true']"):
                ui_analysis["clickable_content"].append({
                    "text": node.get("text", ""),
                    "content_desc": node.get("content-desc", ""),
                    "bounds": node.get("bounds", ""),
                    "class": node.get("class", "")
                })
            
            self.test_results["ui_analysis"] = ui_analysis
            
            print(f"  📊 Total UI elements: {ui_analysis['total_elements']}")
            print(f"  🔘 Clickable elements: {ui_analysis['clickable_elements']}")
            print(f"  📝 Text elements: {ui_analysis['text_elements']}")
            print(f"  👁️ Visible elements: {ui_analysis['visible_elements']}")
            
            # Show text content
            print(f"  📝 Text content found:")
            for text_item in ui_analysis["text_content"]:
                print(f"    • {text_item['text']}")
            
            # Show clickable content
            print(f"  🔘 Clickable elements found:")
            for clickable_item in ui_analysis["clickable_content"]:
                if clickable_item["text"] or clickable_item["content_desc"]:
                    print(f"    • {clickable_item['text'] or clickable_item['content_desc']}")
            
        except Exception as e:
            print(f"  ❌ UI analysis failed: {e}")
            self.test_results["broken_features"].append("UI Analysis")

    def _test_navigation_functionality(self):
        """Test navigation functionality"""
        print("\n🧭 Testing Navigation Functionality...")
        
        navigation_analysis = {
            "navigation_elements_found": [],
            "navigation_tests": {},
            "working_navigation": [],
            "broken_navigation": []
        }
        
        try:
            # Get UI dump
            ui_dump = self._get_ui_dump()
            
            # Find navigation elements
            navigation_texts = ["Home", "Knowledge", "Bookmarks", "Tasks", "Learning"]
            
            for nav_text in navigation_texts:
                print(f"  🧭 Testing navigation to: {nav_text}")
                
                # Find navigation element
                nav_element = None
                for node in ui_dump.findall(".//node"):
                    if node.get("text") == nav_text and node.get("clickable") == "true":
                        nav_element = node
                        break
                
                if nav_element:
                    navigation_analysis["navigation_elements_found"].append({
                        "text": nav_text,
                        "bounds": nav_element.get("bounds", ""),
                        "class": nav_element.get("class", "")
                    })
                    
                    # Test navigation
                    navigation_result = self._test_navigation_to_screen(nav_text, nav_element)
                    navigation_analysis["navigation_tests"][nav_text] = navigation_result
                    
                    if navigation_result["success"]:
                        navigation_analysis["working_navigation"].append(nav_text)
                        print(f"    ✅ Navigation to {nav_text} works")
                    else:
                        navigation_analysis["broken_navigation"].append(nav_text)
                        print(f"    ❌ Navigation to {nav_text} failed: {navigation_result['error']}")
                else:
                    navigation_analysis["broken_navigation"].append(nav_text)
                    print(f"    ❌ Navigation element for {nav_text} not found")
            
            self.test_results["navigation_analysis"] = navigation_analysis
            
            print(f"  📊 Navigation Summary:")
            print(f"    ✅ Working: {len(navigation_analysis['working_navigation'])}")
            print(f"    ❌ Broken: {len(navigation_analysis['broken_navigation'])}")
            
        except Exception as e:
            print(f"  ❌ Navigation testing failed: {e}")
            self.test_results["broken_features"].append("Navigation Testing")

    def _test_button_interactions(self):
        """Test button interactions"""
        print("\n🔘 Testing Button Interactions...")
        
        button_analysis = {
            "buttons_found": [],
            "button_tests": {},
            "working_buttons": [],
            "broken_buttons": []
        }
        
        try:
            # Get UI dump
            ui_dump = self._get_ui_dump()
            
            # Find buttons
            button_texts = ["Get Started", "Bookmark", "Note", "Task", "Share"]
            
            for button_text in button_texts:
                print(f"  🔘 Testing button: {button_text}")
                
                # Find button element
                button_element = None
                for node in ui_dump.findall(".//node"):
                    if node.get("text") == button_text and node.get("clickable") == "true":
                        button_element = node
                        break
                
                if button_element:
                    button_info = {
                        "text": button_text,
                        "bounds": button_element.get("bounds", ""),
                        "class": button_element.get("class", "")
                    }
                    button_analysis["buttons_found"].append(button_info)
                    
                    # Test button interaction
                    button_result = self._test_button_interaction(button_text, button_element)
                    button_analysis["button_tests"][button_text] = button_result
                    
                    if button_result["success"]:
                        button_analysis["working_buttons"].append(button_text)
                        print(f"    ✅ Button {button_text} works")
                    else:
                        button_analysis["broken_buttons"].append(button_text)
                        print(f"    ❌ Button {button_text} failed: {button_result['error']}")
                else:
                    button_analysis["broken_buttons"].append(button_text)
                    print(f"    ❌ Button {button_text} not found")
            
            self.test_results["button_analysis"] = button_analysis
            
            print(f"  📊 Button Summary:")
            print(f"    ✅ Working: {len(button_analysis['working_buttons'])}")
            print(f"    ❌ Broken: {len(button_analysis['broken_buttons'])}")
            
        except Exception as e:
            print(f"  ❌ Button testing failed: {e}")
            self.test_results["broken_features"].append("Button Testing")

    def _analyze_colors_and_design(self):
        """Analyze colors and design"""
        print("\n🎨 Analyzing Colors and Design...")
        
        color_analysis = {
            "design_elements_found": [],
            "color_analysis": "Not implemented - requires screenshot analysis",
            "gradient_analysis": "Not implemented - requires screenshot analysis",
            "spacing_analysis": "Not implemented - requires UI measurement",
            "typography_analysis": "Not implemented - requires font analysis"
        }
        
        try:
            # Get UI dump
            ui_dump = self._get_ui_dump()
            
            # Look for design-related elements
            design_elements = []
            for node in ui_dump.findall(".//node"):
                class_name = node.get("class", "")
                if "View" in class_name or "Card" in class_name or "Button" in class_name:
                    design_elements.append({
                        "class": class_name,
                        "bounds": node.get("bounds", ""),
                        "resource_id": node.get("resource-id", "")
                    })
            
            color_analysis["design_elements_found"] = design_elements
            
            print(f"  🎨 Design elements found: {len(design_elements)}")
            print(f"  📊 Color analysis: Not implemented (requires screenshot analysis)")
            print(f"  📊 Gradient analysis: Not implemented (requires screenshot analysis)")
            print(f"  📊 Spacing analysis: Not implemented (requires UI measurement)")
            print(f"  📊 Typography analysis: Not implemented (requires font analysis)")
            
            self.test_results["color_analysis"] = color_analysis
            
        except Exception as e:
            print(f"  ❌ Color/design analysis failed: {e}")
            self.test_results["broken_features"].append("Color/Design Analysis")

    def _test_navigation_to_screen(self, screen_name: str, nav_element) -> Dict:
        """Test navigation to a specific screen"""
        try:
            # Get UI state before navigation
            ui_before = self._get_ui_dump()
            
            # Tap on navigation element
            bounds = nav_element.get("bounds", "")
            if bounds:
                coords = self._parse_bounds_to_coords(bounds)
                if coords:
                    subprocess.run([
                        'adb', '-s', self.vivo_device_id, 'shell', 'input', 'tap',
                        str(coords[0]), str(coords[1])
                    ], timeout=5)
                    
                    time.sleep(2)  # Wait for navigation
                    
                    # Get UI state after navigation
                    ui_after = self._get_ui_dump()
                    
                    # Check if screen changed
                    screen_changed = self._detect_screen_change(ui_before, ui_after, screen_name)
                    
                    return {
                        "success": screen_changed,
                        "error": None if screen_changed else "Screen did not change after navigation"
                    }
            
            return {"success": False, "error": "Could not parse bounds or tap element"}
            
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _test_button_interaction(self, button_text: str, button_element) -> Dict:
        """Test button interaction"""
        try:
            # Get UI state before interaction
            ui_before = self._get_ui_dump()
            
            # Tap on button
            bounds = button_element.get("bounds", "")
            if bounds:
                coords = self._parse_bounds_to_coords(bounds)
                if coords:
                    subprocess.run([
                        'adb', '-s', self.vivo_device_id, 'shell', 'input', 'tap',
                        str(coords[0]), str(coords[1])
                    ], timeout=5)
                    
                    time.sleep(1)  # Wait for interaction
                    
                    # Get UI state after interaction
                    ui_after = self._get_ui_dump()
                    
                    # Check if interaction had effect
                    interaction_worked = self._detect_interaction_effect(ui_before, ui_after, button_text)
                    
                    return {
                        "success": interaction_worked,
                        "error": None if interaction_worked else "No effect detected after button interaction"
                    }
            
            return {"success": False, "error": "Could not parse bounds or tap element"}
            
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _detect_screen_change(self, ui_before: ET.Element, ui_after: ET.Element, expected_screen: str) -> bool:
        """Detect if screen changed after navigation"""
        try:
            # Simple check: compare text content
            text_before = [node.get("text", "") for node in ui_before.findall(".//node[@text!='']")]
            text_after = [node.get("text", "") for node in ui_after.findall(".//node[@text!='']")]
            
            # If text content is different, screen might have changed
            if text_before != text_after:
                # Check if expected screen indicators are present
                screen_indicators = {
                    "knowledge": ["Knowledge Hub", "AI Chat", "Smart Collections"],
                    "bookmarks": ["Bookmarks", "Add Bookmark"],
                    "actionables": ["Tasks", "Actionables", "Add Task"],
                    "learning": ["Learning Paths", "Progress", "Courses"],
                    "home": ["Brain Spark", "Welcome to Brain Spark"]
                }
                
                if expected_screen in screen_indicators:
                    for indicator in screen_indicators[expected_screen]:
                        if any(indicator in text for text in text_after):
                            return True
            
            return False
            
        except Exception:
            return False

    def _detect_interaction_effect(self, ui_before: ET.Element, ui_after: ET.Element, button_text: str) -> bool:
        """Detect if button interaction had an effect"""
        try:
            # Simple check: compare UI state
            text_before = [node.get("text", "") for node in ui_before.findall(".//node[@text!='']")]
            text_after = [node.get("text", "") for node in ui_after.findall(".//node[@text!='']")]
            
            # If text content is different, interaction might have worked
            if text_before != text_after:
                return True
            
            # Check for specific button effects
            if button_text == "Get Started":
                # Should navigate to knowledge screen
                return any("Knowledge" in text for text in text_after)
            elif button_text in ["Bookmark", "Note", "Task"]:
                # Should show some feedback or navigate
                return len(text_after) != len(text_before)
            
            return False
            
        except Exception:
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

    def _generate_comprehensive_analysis(self):
        """Generate comprehensive analysis"""
        print("\n📊 Generating Comprehensive Analysis...")
        
        # Calculate overall score
        total_features = len(self.test_results["working_features"]) + len(self.test_results["broken_features"])
        working_features = len(self.test_results["working_features"])
        
        if total_features > 0:
            self.test_results["overall_score"] = (working_features / total_features) * 100
        
        # Generate recommendations
        recommendations = []
        
        # Navigation recommendations
        if "Navigation Testing" in self.test_results["broken_features"]:
            recommendations.append({
                "priority": "CRITICAL",
                "category": "Navigation",
                "issue": "Navigation system not working",
                "solution": "Fix navigation routing and screen transitions",
                "impact": "High - Users cannot access other screens"
            })
        
        # Button recommendations
        if "Button Testing" in self.test_results["broken_features"]:
            recommendations.append({
                "priority": "HIGH",
                "category": "Buttons",
                "issue": "Button interactions not working",
                "solution": "Fix button click handlers and navigation",
                "impact": "High - Core functionality broken"
            })
        
        # UI recommendations
        if "UI Analysis" in self.test_results["broken_features"]:
            recommendations.append({
                "priority": "MEDIUM",
                "category": "UI Analysis",
                "issue": "UI analysis failed",
                "solution": "Fix UI dump and analysis system",
                "impact": "Medium - Testing system broken"
            })
        
        self.test_results["recommendations"] = recommendations
        
        # Save results
        with open('testing/comprehensive_broken_app_test_results.json', 'w') as f:
            json.dump(self.test_results, f, indent=2)
        
        # Print summary
        print(f"\n🎯 COMPREHENSIVE BROKEN APP TEST RESULTS")
        print("=" * 50)
        print(f"📊 Overall Score: {self.test_results['overall_score']:.1f}%")
        print(f"✅ Working Features: {len(self.test_results['working_features'])}")
        print(f"❌ Broken Features: {len(self.test_results['broken_features'])}")
        print(f"💡 Recommendations: {len(recommendations)}")
        
        if self.test_results["working_features"]:
            print(f"\n✅ WORKING FEATURES:")
            for feature in self.test_results["working_features"]:
                print(f"  • {feature}")
        
        if self.test_results["broken_features"]:
            print(f"\n❌ BROKEN FEATURES:")
            for feature in self.test_results["broken_features"]:
                print(f"  • {feature}")
        
        if recommendations:
            print(f"\n💡 RECOMMENDATIONS:")
            for i, rec in enumerate(recommendations, 1):
                print(f"  {i}. [{rec['priority']}] {rec['category']}")
                print(f"     Issue: {rec['issue']}")
                print(f"     Solution: {rec['solution']}")
                print(f"     Impact: {rec['impact']}")
        
        print(f"\n📄 Detailed results saved to: testing/comprehensive_broken_app_test_results.json")

def main():
    """Main function"""
    tester = ComprehensiveBrokenAppTester()
    tester.run_comprehensive_broken_app_test()

if __name__ == "__main__":
    main()
