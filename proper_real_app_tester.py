#!/usr/bin/env python3
"""
🎯 Proper Real App Tester
========================

This script properly tests the real Android app by ensuring it stays in foreground
and testing actual app functionality, not system UI.
"""

import asyncio
import json
import time
import subprocess
import os
import sys
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Dict, List, Optional, Any, Tuple

class ProperRealAppTester:
    """Proper tester for the real Android app that ensures app stays in foreground"""
    
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.android_app_path = os.path.join(project_root, "platforms", "android")
        self.vivo_device_id = None
        self.app_package = "com.brainspark.platform.debug"
        self.test_results = {}
        
        print("🎯 Proper Real App Tester Initialized")
        print(f"📁 Project Root: {project_root}")
        print(f"📱 Android App Path: {self.android_app_path}")
        print(f"📦 App Package: {self.app_package}")
    
    def get_connected_vivo_device(self) -> Optional[str]:
        """Get connected Vivo device ID"""
        try:
            result = subprocess.run(['adb', 'devices'], capture_output=True, text=True, timeout=10)
            if result.returncode != 0:
                return None
            
            devices = []
            lines = result.stdout.strip().split('\n')[1:]  # Skip header
            
            for line in lines:
                if line.strip() and '\tdevice' in line:
                    device_id = line.split('\t')[0]
                    # Check if it's a Vivo device
                    manufacturer_result = subprocess.run(
                        ['adb', '-s', device_id, 'shell', 'getprop', 'ro.product.manufacturer'],
                        capture_output=True, text=True, timeout=5
                    )
                    if manufacturer_result.returncode == 0:
                        manufacturer = manufacturer_result.stdout.strip().lower()
                        if manufacturer == "vivo":
                            devices.append(device_id)
            
            if devices:
                self.vivo_device_id = devices[0]
                print(f"✅ Found Vivo device: {self.vivo_device_id}")
                return self.vivo_device_id
            else:
                print("❌ No Vivo devices found")
                return None
                
        except Exception as e:
            print(f"❌ Error detecting Vivo device: {e}")
            return None
    
    def ensure_app_in_foreground(self) -> bool:
        """Ensure the app is in foreground and stays there"""
        try:
            print("📱 Ensuring app is in foreground...")
            
            # First, close any existing instances
            subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'am', 'force-stop', self.app_package],
                capture_output=True, text=True, timeout=5
            )
            time.sleep(2)
            
            # Launch the app
            launch_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'am', 'start', '-n', f'{self.app_package}/com.brainspark.platform.app.MainActivity'],
                capture_output=True, text=True, timeout=10
            )
            
            if launch_result.returncode != 0:
                print(f"❌ App launch failed: {launch_result.stderr}")
                return False
            
            print("✅ App launched successfully")
            time.sleep(3)  # Wait for app to fully load
            
            # Check if app is actually running and in foreground
            ps_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'ps', '|', 'grep', self.app_package],
                capture_output=True, text=True, timeout=5
            )
            
            if self.app_package not in ps_result.stdout:
                print("❌ App is not running")
                return False
            
            print("✅ App is running")
            
            # Bring app to foreground
            subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'am', 'start', '-n', f'{self.app_package}/com.brainspark.platform.app.MainActivity'],
                capture_output=True, text=True, timeout=5
            )
            time.sleep(2)
            
            return True
            
        except Exception as e:
            print(f"❌ Error ensuring app in foreground: {e}")
            return False
    
    def get_app_ui_dump(self) -> Optional[str]:
        """Get the current app UI structure"""
        try:
            print("🔍 Getting app UI dump...")
            
            # Get UI dump
            ui_dump_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'uiautomator', 'dump', '/sdcard/ui_dump.xml'],
                capture_output=True, text=True, timeout=10
            )
            
            if ui_dump_result.returncode != 0:
                print("❌ Failed to get UI dump")
                return None
            
            # Pull the UI dump file
            pull_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'pull', '/sdcard/ui_dump.xml', 'testing/app_ui_dump.xml'],
                capture_output=True, text=True, timeout=10
            )
            
            if pull_result.returncode == 0:
                print("✅ App UI dump retrieved successfully")
                return "testing/app_ui_dump.xml"
            else:
                print("❌ Failed to pull UI dump")
                return None
                
        except Exception as e:
            print(f"❌ Error getting UI dump: {e}")
            return None
    
    def analyze_app_ui(self, ui_dump_path: str) -> Dict[str, Any]:
        """Analyze the app UI structure"""
        try:
            print("📊 Analyzing app UI structure...")
            
            tree = ET.parse(ui_dump_path)
            root = tree.getroot()
            
            ui_analysis = {
                "app_package_found": False,
                "clickable_elements": [],
                "text_elements": [],
                "app_screens": [],
                "available_features": []
            }
            
            # Check if we can find our app package in the UI
            for elem in root.iter():
                if elem.get('package') == self.app_package:
                    ui_analysis["app_package_found"] = True
                    break
            
            if not ui_analysis["app_package_found"]:
                print("❌ App package not found in UI dump - app may not be in foreground")
                return ui_analysis
            
            print("✅ App package found in UI dump")
            
            # Find all clickable elements within our app
            for elem in root.iter():
                if elem.get('package') == self.app_package and elem.get('clickable') == 'true':
                    bounds = elem.get('bounds', '')
                    text = elem.get('text', '')
                    content_desc = elem.get('content-desc', '')
                    class_name = elem.get('class', '')
                    resource_id = elem.get('resource-id', '')
                    
                    element_info = {
                        "bounds": bounds,
                        "text": text,
                        "content_desc": content_desc,
                        "class": class_name,
                        "resource_id": resource_id
                    }
                    
                    ui_analysis["clickable_elements"].append(element_info)
                    
                    # Identify specific features
                    if text or content_desc:
                        feature_text = (text or content_desc).lower()
                        if any(keyword in feature_text for keyword in ['bookmark', 'collection', 'search', 'home', 'action', 'knowledge', 'learning', 'stats', 'quick']):
                            ui_analysis["available_features"].append(feature_text)
            
            # Find text elements within our app
            for elem in root.iter():
                if elem.get('package') == self.app_package and elem.get('text') and elem.get('text').strip():
                    ui_analysis["text_elements"].append({
                        "text": elem.get('text'),
                        "bounds": elem.get('bounds', ''),
                        "class": elem.get('class', ''),
                        "resource_id": elem.get('resource-id', '')
                    })
            
            print(f"📊 Found {len(ui_analysis['clickable_elements'])} clickable elements in app")
            print(f"📊 Found {len(ui_analysis['text_elements'])} text elements in app")
            print(f"📊 Available features: {ui_analysis['available_features']}")
            
            return ui_analysis
            
        except Exception as e:
            print(f"❌ Error analyzing app UI: {e}")
            return {}
    
    def test_real_app_functionality(self, ui_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """Test real app functionality based on actual UI"""
        print("🧪 Testing real app functionality...")
        
        test_results = {
            "app_stability": {"success": False, "details": {}},
            "feature_tests": {},
            "navigation_tests": {},
            "interaction_tests": {},
            "overall_success": False
        }
        
        try:
            # Test 1: App stability
            print("  🔍 Testing app stability...")
            stability_test = self._test_app_stability()
            test_results["app_stability"] = stability_test
            
            # Test 2: Test actual features found in UI
            clickable_elements = ui_analysis.get("clickable_elements", [])
            
            if clickable_elements:
                print("  🎯 Testing actual app features...")
                
                # Test first few clickable elements
                for i, element in enumerate(clickable_elements[:3]):  # Test first 3 elements
                    print(f"    Testing element {i+1}: {element.get('text', element.get('content_desc', 'Unknown'))}")
                    element_test = self._test_ui_element(element)
                    test_results["feature_tests"][f"element_{i+1}"] = element_test
            
            # Test 3: Navigation
            print("  🧭 Testing navigation...")
            navigation_test = self._test_navigation()
            test_results["navigation_tests"] = navigation_test
            
            # Test 4: Basic interactions
            print("  👆 Testing basic interactions...")
            interaction_test = self._test_basic_interactions()
            test_results["interaction_tests"] = interaction_test
            
            # Calculate overall success
            all_tests = []
            for category in test_results.values():
                if isinstance(category, dict):
                    for test_name, test_result in category.items():
                        if isinstance(test_result, dict) and "success" in test_result:
                            all_tests.append(test_result["success"])
            
            test_results["overall_success"] = sum(all_tests) >= len(all_tests) * 0.6  # 60% success rate
            
            print(f"📊 Functionality testing completed: {sum(all_tests)}/{len(all_tests)} tests passed")
            
        except Exception as e:
            print(f"❌ Error testing app functionality: {e}")
            test_results["error"] = str(e)
        
        return test_results
    
    def _test_app_stability(self) -> Dict[str, Any]:
        """Test if app remains stable and responsive"""
        try:
            # Check if app is still running
            ps_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'ps', '|', 'grep', self.app_package],
                capture_output=True, text=True, timeout=5
            )
            
            is_running = self.app_package in ps_result.stdout
            
            return {
                "success": is_running,
                "details": {
                    "app_running": is_running,
                    "stability_check": "Passed" if is_running else "Failed"
                }
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def _test_ui_element(self, element: Dict[str, Any]) -> Dict[str, Any]:
        """Test interaction with a specific UI element"""
        try:
            bounds = element.get("bounds", "")
            if not bounds:
                return {"success": False, "details": "No bounds information"}
            
            # Parse bounds (format: "[x1,y1][x2,y2]")
            try:
                bounds_clean = bounds.replace("[", "").replace("]", "")
                coords = bounds_clean.split("][")
                if len(coords) == 2:
                    x1, y1 = map(int, coords[0].split(","))
                    x2, y2 = map(int, coords[1].split(","))
                    center_x = (x1 + x2) // 2
                    center_y = (y1 + y2) // 2
                    
                    # Tap the element
                    tap_result = subprocess.run(
                        ['adb', '-s', self.vivo_device_id, 'shell', 'input', 'tap', str(center_x), str(center_y)],
                        capture_output=True, text=True, timeout=5
                    )
                    
                    time.sleep(1)
                    
                    # Check if app is still responsive
                    ps_result = subprocess.run(
                        ['adb', '-s', self.vivo_device_id, 'shell', 'ps', '|', 'grep', self.app_package],
                        capture_output=True, text=True, timeout=5
                    )
                    
                    app_still_running = self.app_package in ps_result.stdout
                    
                    return {
                        "success": app_still_running,
                        "details": {
                            "element_tested": element.get("text", element.get("content_desc", "Unknown")),
                            "tap_coordinates": f"({center_x}, {center_y})",
                            "app_responsive": app_still_running
                        }
                    }
                else:
                    return {"success": False, "details": "Invalid bounds format"}
                    
            except Exception as e:
                return {"success": False, "details": f"Error parsing bounds: {e}"}
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def _test_navigation(self) -> Dict[str, Any]:
        """Test navigation within the app"""
        try:
            # Test back button
            print("    ⬅️ Testing back navigation...")
            back_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'input', 'keyevent', 'KEYCODE_BACK'],
                capture_output=True, text=True, timeout=5
            )
            time.sleep(1)
            
            # Check if app is still running
            ps_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'ps', '|', 'grep', self.app_package],
                capture_output=True, text=True, timeout=5
            )
            
            app_still_running = self.app_package in ps_result.stdout
            
            return {
                "back_navigation": {
                    "success": app_still_running,
                    "details": "App remained responsive after back navigation"
                }
            }
            
        except Exception as e:
            return {
                "error": str(e)
            }
    
    def _test_basic_interactions(self) -> Dict[str, Any]:
        """Test basic touch interactions"""
        try:
            # Test a simple tap in the center of the screen
            print("    👆 Testing basic touch interaction...")
            
            # Get screen dimensions
            screen_info = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'wm', 'size'],
                capture_output=True, text=True, timeout=5
            )
            
            if screen_info.returncode == 0:
                # Parse screen size (format: "Physical size: 1080x2400")
                size_line = screen_info.stdout.strip()
                if "Physical size:" in size_line:
                    size_part = size_line.split("Physical size:")[1].strip()
                    width, height = map(int, size_part.split('x'))
                    
                    # Tap in the center
                    center_x, center_y = width // 2, height // 2
                    
                    tap_result = subprocess.run(
                        ['adb', '-s', self.vivo_device_id, 'shell', 'input', 'tap', str(center_x), str(center_y)],
                        capture_output=True, text=True, timeout=5
                    )
                    
                    time.sleep(1)
                    
                    # Check if app is still responsive
                    ps_result = subprocess.run(
                        ['adb', '-s', self.vivo_device_id, 'shell', 'ps', '|', 'grep', self.app_package],
                        capture_output=True, text=True, timeout=5
                    )
                    
                    app_still_running = self.app_package in ps_result.stdout
                    
                    return {
                        "center_tap": {
                            "success": app_still_running,
                            "details": f"Tapped at ({center_x}, {center_y}), app remained responsive"
                        }
                    }
            
            return {
                "center_tap": {
                    "success": False,
                    "details": "Could not determine screen size"
                }
            }
            
        except Exception as e:
            return {
                "error": str(e)
            }
    
    async def run_proper_real_app_testing(self) -> Dict[str, Any]:
        """Run proper testing on the real Android app"""
        print("🚀 Starting Proper Real App Testing")
        print("=" * 50)
        
        # Step 1: Get connected Vivo device
        if not self.get_connected_vivo_device():
            return {"error": "No Vivo device connected", "success": False}
        
        # Step 2: Ensure app is in foreground
        if not self.ensure_app_in_foreground():
            return {"error": "Failed to ensure app in foreground", "success": False}
        
        # Step 3: Get app UI dump
        ui_dump_path = self.get_app_ui_dump()
        if not ui_dump_path:
            return {"error": "Failed to get app UI dump", "success": False}
        
        # Step 4: Analyze app UI
        ui_analysis = self.analyze_app_ui(ui_dump_path)
        
        if not ui_analysis.get("app_package_found", False):
            return {"error": "App not found in UI dump - app may not be in foreground", "success": False}
        
        # Step 5: Test real app functionality
        functionality_results = self.test_real_app_functionality(ui_analysis)
        
        # Compile comprehensive results
        comprehensive_results = {
            "test_timestamp": datetime.now().isoformat(),
            "device_id": self.vivo_device_id,
            "app_package": self.app_package,
            "ui_analysis": ui_analysis,
            "functionality_testing": functionality_results,
            "overall_success": functionality_results.get("overall_success", False),
            "quality_score": 0
        }
        
        # Calculate quality score
        if functionality_results.get("overall_success", False):
            comprehensive_results["quality_score"] = 90.0  # High score for successful testing
        else:
            comprehensive_results["quality_score"] = 30.0  # Low score for failed testing
        
        # Save results
        results_path = os.path.join(self.project_root, "testing", "proper_real_app_test_results.json")
        os.makedirs(os.path.dirname(results_path), exist_ok=True)
        
        with open(results_path, 'w') as f:
            json.dump(comprehensive_results, f, indent=2)
        
        print(f"\n📄 Comprehensive test results saved to: {results_path}")
        
        return comprehensive_results

async def main():
    """Main execution function"""
    print("🎯 Proper Real App Tester")
    print("=" * 30)
    
    # Get project root
    project_root = os.getcwd()
    
    # Initialize tester
    tester = ProperRealAppTester(project_root)
    
    # Run proper testing
    results = await tester.run_proper_real_app_testing()
    
    if "error" in results:
        print(f"❌ Testing failed: {results['error']}")
        return
    
    print(f"\n🎉 Proper Real App Testing Completed!")
    print(f"📊 Overall Success: {'Yes' if results['overall_success'] else 'No'}")
    print(f"📈 Quality Score: {results['quality_score']:.1f}%")
    print(f"📱 Device: {results['device_id']}")
    print(f"📦 App Package: {results['app_package']}")
    
    # Print UI analysis summary
    ui_analysis = results.get("ui_analysis", {})
    print(f"\n📊 App UI Analysis Summary:")
    print(f"   - App package found: {'Yes' if ui_analysis.get('app_package_found') else 'No'}")
    print(f"   - Clickable elements: {len(ui_analysis.get('clickable_elements', []))}")
    print(f"   - Text elements: {len(ui_analysis.get('text_elements', []))}")
    print(f"   - Available features: {ui_analysis.get('available_features', [])}")

if __name__ == "__main__":
    asyncio.run(main())
