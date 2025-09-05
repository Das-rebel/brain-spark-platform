#!/usr/bin/env python3
"""
Real App Builder and Tester
Actually builds the BrainSpark Android app and tests it properly
This will build the real app and test all the features we've implemented
"""

import subprocess
import json
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Dict, List, Tuple, Optional
import re
import os

class RealAppBuilderAndTester:
    def __init__(self):
        self.project_root = "/Users/Subho/CascadeProjects/brain-spark-platform"
        self.android_project_path = os.path.join(self.project_root, "platforms/android")
        self.vivo_device_id = "emulator-5554"
        self.app_package = "com.brainspark.platform.debug"
        self.main_activity = "com.brainspark.platform.app.MainActivity"
        self.test_results = {
            "timestamp": datetime.now().isoformat(),
            "build_status": {},
            "app_features": {},
            "navigation_test": {},
            "ui_analysis": {},
            "overall_score": 0
        }

    def build_and_test_real_app(self):
        """Build and test the real BrainSpark Android app"""
        print("🔨 REAL APP BUILDER AND TESTER")
        print("=" * 40)
        print("🎯 Building and testing the actual BrainSpark Android app")
        print("📱 Testing all implemented features and screens")
        print()
        
        try:
            # 1. Build the Android app
            self._build_android_app()
            
            # 2. Install the app on device
            self._install_app_on_device()
            
            # 3. Test app launch and navigation
            self._test_app_launch_and_navigation()
            
            # 4. Test all screens and features
            self._test_all_screens_and_features()
            
            # 5. Analyze UI and functionality
            self._analyze_ui_and_functionality()
            
            # 6. Generate comprehensive report
            self._generate_comprehensive_report()
            
        except Exception as e:
            print(f"❌ Build and test failed: {e}")
            self.test_results["error"] = str(e)

    def _build_android_app(self):
        """Build the Android app"""
        print("🔨 Building Android App...")
        
        try:
            # Change to Android project directory
            os.chdir(self.android_project_path)
            
            # Clean and build the app
            print("  🧹 Cleaning project...")
            clean_result = subprocess.run(
                ['./gradlew', 'clean'],
                capture_output=True, text=True, timeout=60
            )
            
            if clean_result.returncode != 0:
                print(f"    ⚠️ Clean warning: {clean_result.stderr}")
            
            print("  🔨 Building debug APK...")
            build_result = subprocess.run(
                ['./gradlew', 'assembleDebug'],
                capture_output=True, text=True, timeout=300
            )
            
            if build_result.returncode == 0:
                print("  ✅ Build successful!")
                self.test_results["build_status"] = {
                    "success": True,
                    "build_time": datetime.now().isoformat(),
                    "apk_path": "app/build/outputs/apk/debug/app-debug.apk"
                }
            else:
                print(f"  ❌ Build failed: {build_result.stderr}")
                self.test_results["build_status"] = {
                    "success": False,
                    "error": build_result.stderr
                }
                raise Exception("Android app build failed")
                
        except Exception as e:
            print(f"  ❌ Build error: {e}")
            self.test_results["build_status"] = {
                "success": False,
                "error": str(e)
            }
            raise

    def _install_app_on_device(self):
        """Install the app on the Vivo device"""
        print("\n📱 Installing App on Device...")
        
        try:
            # Check if device is connected
            devices_result = subprocess.run(
                ['adb', 'devices'],
                capture_output=True, text=True, timeout=10
            )
            
            if self.vivo_device_id not in devices_result.stdout:
                print(f"  ⚠️ Device {self.vivo_device_id} not connected")
                print("  📱 Available devices:")
                print(devices_result.stdout)
                # Try to connect to any available device
                lines = devices_result.stdout.strip().split('\n')[1:]  # Skip header
                for line in lines:
                    if line.strip() and '\tdevice' in line:
                        device_id = line.split('\t')[0]
                        print(f"  🔄 Using device: {device_id}")
                        self.vivo_device_id = device_id
                        break
                else:
                    raise Exception("No devices connected")
            
            # Install the APK
            apk_path = os.path.join(self.android_project_path, "app/build/outputs/apk/debug/app-debug.apk")
            
            if not os.path.exists(apk_path):
                raise Exception(f"APK not found at {apk_path}")
            
            print(f"  📦 Installing APK: {apk_path}")
            install_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'install', '-r', apk_path],
                capture_output=True, text=True, timeout=60
            )
            
            if install_result.returncode == 0:
                print("  ✅ App installed successfully!")
                self.test_results["install_status"] = {
                    "success": True,
                    "device_id": self.vivo_device_id,
                    "apk_path": apk_path
                }
            else:
                print(f"  ❌ Install failed: {install_result.stderr}")
                self.test_results["install_status"] = {
                    "success": False,
                    "error": install_result.stderr
                }
                raise Exception("App installation failed")
                
        except Exception as e:
            print(f"  ❌ Install error: {e}")
            self.test_results["install_status"] = {
                "success": False,
                "error": str(e)
            }
            raise

    def _test_app_launch_and_navigation(self):
        """Test app launch and navigation"""
        print("\n🚀 Testing App Launch and Navigation...")
        
        try:
            # Launch the app
            print("  🚀 Launching app...")
            launch_result = subprocess.run(
                ['adb', '-s', self.vivo_device_id, 'shell', 'am', 'start', '-n', 
                 f'{self.app_package}/{self.main_activity}'],
                capture_output=True, text=True, timeout=10
            )
            
            if launch_result.returncode != 0:
                raise Exception(f"App launch failed: {launch_result.stderr}")
            
            print("  ✅ App launched successfully!")
            time.sleep(3)  # Wait for app to load
            
            # Test navigation to each screen
            navigation_tests = {}
            screens = ["home", "knowledge", "bookmarks", "actionables", "learning"]
            
            for screen in screens:
                print(f"  🧭 Testing navigation to: {screen}")
                
                # Get UI dump before navigation
                ui_before = self._get_ui_dump()
                
                # Navigate to screen
                navigation_result = self._navigate_to_screen(screen)
                
                # Get UI dump after navigation
                time.sleep(2)
                ui_after = self._get_ui_dump()
                
                # Analyze navigation result
                screen_changed = self._detect_screen_change(ui_before, ui_after, screen)
                
                navigation_tests[screen] = {
                    "success": navigation_result,
                    "screen_changed": screen_changed,
                    "ui_elements_before": len(ui_before.findall(".//node")),
                    "ui_elements_after": len(ui_after.findall(".//node"))
                }
                
                if navigation_result and screen_changed:
                    print(f"    ✅ Navigation to {screen} successful")
                else:
                    print(f"    ❌ Navigation to {screen} failed")
            
            self.test_results["navigation_test"] = navigation_tests
            
        except Exception as e:
            print(f"  ❌ Navigation test error: {e}")
            self.test_results["navigation_test"] = {"error": str(e)}

    def _test_all_screens_and_features(self):
        """Test all screens and features"""
        print("\n🎯 Testing All Screens and Features...")
        
        try:
            # Test each screen's features
            screen_tests = {}
            
            # Test Home Screen
            print("  🏠 Testing Home Screen...")
            home_test = self._test_home_screen()
            screen_tests["home"] = home_test
            
            # Test Knowledge Hub Screen
            print("  🧠 Testing Knowledge Hub Screen...")
            knowledge_test = self._test_knowledge_screen()
            screen_tests["knowledge"] = knowledge_test
            
            # Test Bookmarks Screen
            print("  📚 Testing Bookmarks Screen...")
            bookmarks_test = self._test_bookmarks_screen()
            screen_tests["bookmarks"] = bookmarks_test
            
            # Test Actionables Screen
            print("  ✅ Testing Actionables Screen...")
            actionables_test = self._test_actionables_screen()
            screen_tests["actionables"] = actionables_test
            
            # Test Learning Paths Screen
            print("  🎓 Testing Learning Paths Screen...")
            learning_test = self._test_learning_screen()
            screen_tests["learning"] = learning_test
            
            self.test_results["app_features"] = screen_tests
            
        except Exception as e:
            print(f"  ❌ Feature test error: {e}")
            self.test_results["app_features"] = {"error": str(e)}

    def _test_home_screen(self):
        """Test home screen features"""
        ui_dump = self._get_ui_dump()
        
        # Look for home screen elements
        home_elements = {
            "brain_spark_title": self._find_element_by_text(ui_dump, "Brain Spark"),
            "welcome_message": self._find_element_by_text(ui_dump, "Welcome to Brain Spark"),
            "get_started_button": self._find_element_by_text(ui_dump, "Get Started"),
            "quick_actions": self._find_element_by_text(ui_dump, "Quick Actions"),
            "features_section": self._find_element_by_text(ui_dump, "Features")
        }
        
        # Test quick action buttons
        quick_actions = {
            "bookmark": self._find_element_by_text(ui_dump, "Bookmark"),
            "note": self._find_element_by_text(ui_dump, "Note"),
            "task": self._find_element_by_text(ui_dump, "Task")
        }
        
        return {
            "elements_found": {k: v is not None for k, v in home_elements.items()},
            "quick_actions_found": {k: v is not None for k, v in quick_actions.items()},
            "total_elements": len(ui_dump.findall(".//node")),
            "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']"))
        }

    def _test_knowledge_screen(self):
        """Test knowledge screen features"""
        ui_dump = self._get_ui_dump()
        
        knowledge_elements = {
            "knowledge_hub_title": self._find_element_by_text(ui_dump, "Knowledge Hub"),
            "ai_chat": self._find_element_by_text(ui_dump, "AI Chat"),
            "smart_collections": self._find_element_by_text(ui_dump, "Smart Collections"),
            "semantic_search": self._find_element_by_text(ui_dump, "Semantic Search"),
            "platform_integration": self._find_element_by_text(ui_dump, "Platform Integration")
        }
        
        return {
            "elements_found": {k: v is not None for k, v in knowledge_elements.items()},
            "total_elements": len(ui_dump.findall(".//node")),
            "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']"))
        }

    def _test_bookmarks_screen(self):
        """Test bookmarks screen features"""
        ui_dump = self._get_ui_dump()
        
        bookmark_elements = {
            "bookmarks_title": self._find_element_by_text(ui_dump, "Bookmarks"),
            "bulk_actions": self._find_element_by_text(ui_dump, "Bulk Actions"),
            "select_all": self._find_element_by_text(ui_dump, "Select All"),
            "export": self._find_element_by_text(ui_dump, "Export"),
            "organize": self._find_element_by_text(ui_dump, "Organize")
        }
        
        return {
            "elements_found": {k: v is not None for k, v in bookmark_elements.items()},
            "total_elements": len(ui_dump.findall(".//node")),
            "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']"))
        }

    def _test_actionables_screen(self):
        """Test actionables screen features"""
        ui_dump = self._get_ui_dump()
        
        actionable_elements = {
            "actionables_title": self._find_element_by_text(ui_dump, "Actionables"),
            "progress_overview": self._find_element_by_text(ui_dump, "Progress Overview"),
            "completed": self._find_element_by_text(ui_dump, "Completed"),
            "in_progress": self._find_element_by_text(ui_dump, "In Progress"),
            "pending": self._find_element_by_text(ui_dump, "Pending")
        }
        
        return {
            "elements_found": {k: v is not None for k, v in actionable_elements.items()},
            "total_elements": len(ui_dump.findall(".//node")),
            "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']"))
        }

    def _test_learning_screen(self):
        """Test learning screen features"""
        ui_dump = self._get_ui_dump()
        
        learning_elements = {
            "learning_paths_title": self._find_element_by_text(ui_dump, "Learning Paths"),
            "ai_builder": self._find_element_by_text(ui_dump, "AI Learning Path Builder"),
            "create_new_path": self._find_element_by_text(ui_dump, "Create New Path"),
            "react_fundamentals": self._find_element_by_text(ui_dump, "React Fundamentals"),
            "design_systems": self._find_element_by_text(ui_dump, "Design Systems")
        }
        
        return {
            "elements_found": {k: v is not None for k, v in learning_elements.items()},
            "total_elements": len(ui_dump.findall(".//node")),
            "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']"))
        }

    def _navigate_to_screen(self, screen: str) -> bool:
        """Navigate to a specific screen"""
        try:
            if screen == "knowledge":
                return self._tap_element_by_text("Knowledge")
            elif screen == "bookmarks":
                return self._tap_element_by_text("Bookmarks")
            elif screen == "actionables":
                return self._tap_element_by_text("Tasks")
            elif screen == "learning":
                return self._tap_element_by_text("Learning")
            elif screen == "home":
                return self._tap_element_by_text("Home")
            
            return False
        except Exception as e:
            print(f"    ❌ Navigation to {screen} failed: {e}")
            return False

    def _tap_element_by_text(self, text: str) -> bool:
        """Tap on element by text"""
        try:
            ui_dump = self._get_ui_dump()
            
            for node in ui_dump.findall(".//node"):
                if node.get("text") == text and node.get("clickable") == "true":
                    bounds = node.get("bounds")
                    if bounds:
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

    def _find_element_by_text(self, ui_dump: ET.Element, text: str) -> Optional[ET.Element]:
        """Find element by text"""
        for node in ui_dump.findall(".//node"):
            if node.get("text") == text:
                return node
        return None

    def _detect_screen_change(self, ui_before: ET.Element, ui_after: ET.Element, expected_screen: str) -> bool:
        """Detect if screen changed after navigation"""
        try:
            text_before = [node.get("text", "") for node in ui_before.findall(".//node[@text!='']")]
            text_after = [node.get("text", "") for node in ui_after.findall(".//node[@text!='']")]
            
            if text_before != text_after:
                screen_indicators = {
                    "knowledge": ["Knowledge Hub", "AI Chat", "Smart Collections"],
                    "bookmarks": ["Bookmarks", "Bulk Actions"],
                    "actionables": ["Actionables", "Progress Overview"],
                    "learning": ["Learning Paths", "AI Learning Path Builder"],
                    "home": ["Brain Spark", "Welcome to Brain Spark"]
                }
                
                if expected_screen in screen_indicators:
                    for indicator in screen_indicators[expected_screen]:
                        if any(indicator in text for text in text_after):
                            return True
            
            return False
        except Exception:
            return False

    def _get_ui_dump(self) -> ET.Element:
        """Get UI hierarchy dump"""
        try:
            result = subprocess.run([
                'adb', '-s', self.vivo_device_id, 'shell', 'uiautomator', 'dump'
            ], capture_output=True, text=True, timeout=30)
            
            if result.returncode == 0:
                subprocess.run([
                    'adb', '-s', self.vivo_device_id, 'pull', '/sdcard/window_dump.xml', 'ui_dump.xml'
                ], timeout=10)
                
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

    def _analyze_ui_and_functionality(self):
        """Analyze UI and functionality"""
        print("\n🎨 Analyzing UI and Functionality...")
        
        try:
            ui_dump = self._get_ui_dump()
            
            ui_analysis = {
                "total_elements": len(ui_dump.findall(".//node")),
                "clickable_elements": len(ui_dump.findall(".//node[@clickable='true']")),
                "text_elements": len(ui_dump.findall(".//node[@text!='']")),
                "visible_elements": len(ui_dump.findall(".//node[@visible-to-user='true']")),
                "elements_by_class": {},
                "navigation_elements": [],
                "button_elements": []
            }
            
            # Analyze elements by class
            for node in ui_dump.findall(".//node"):
                class_name = node.get("class", "unknown")
                if class_name not in ui_analysis["elements_by_class"]:
                    ui_analysis["elements_by_class"][class_name] = 0
                ui_analysis["elements_by_class"][class_name] += 1
            
            # Find navigation elements
            navigation_texts = ["Home", "Knowledge", "Bookmarks", "Tasks", "Learning"]
            for text in navigation_texts:
                element = self._find_element_by_text(ui_dump, text)
                if element:
                    ui_analysis["navigation_elements"].append({
                        "text": text,
                        "clickable": element.get("clickable") == "true",
                        "bounds": element.get("bounds")
                    })
            
            # Find button elements
            button_texts = ["Get Started", "Start Chat", "Search Now", "Create New Path", "Continue"]
            for text in button_texts:
                element = self._find_element_by_text(ui_dump, text)
                if element:
                    ui_analysis["button_elements"].append({
                        "text": text,
                        "clickable": element.get("clickable") == "true",
                        "bounds": element.get("bounds")
                    })
            
            self.test_results["ui_analysis"] = ui_analysis
            
            print(f"  📊 Total UI elements: {ui_analysis['total_elements']}")
            print(f"  🔘 Clickable elements: {ui_analysis['clickable_elements']}")
            print(f"  📝 Text elements: {ui_analysis['text_elements']}")
            print(f"  👁️ Visible elements: {ui_analysis['visible_elements']}")
            print(f"  🧭 Navigation elements: {len(ui_analysis['navigation_elements'])}")
            print(f"  🔘 Button elements: {len(ui_analysis['button_elements'])}")
            
        except Exception as e:
            print(f"  ❌ UI analysis error: {e}")
            self.test_results["ui_analysis"] = {"error": str(e)}

    def _generate_comprehensive_report(self):
        """Generate comprehensive report"""
        print("\n📊 Generating Comprehensive Report...")
        
        # Calculate overall score
        total_tests = 0
        passed_tests = 0
        
        # Build status
        if self.test_results["build_status"].get("success"):
            passed_tests += 1
        total_tests += 1
        
        # Install status
        if self.test_results.get("install_status", {}).get("success"):
            passed_tests += 1
        total_tests += 1
        
        # Navigation tests
        navigation_tests = self.test_results.get("navigation_test", {})
        if isinstance(navigation_tests, dict) and "error" not in navigation_tests:
            for screen, result in navigation_tests.items():
                total_tests += 1
                if result.get("success") and result.get("screen_changed"):
                    passed_tests += 1
        
        # Feature tests
        app_features = self.test_results.get("app_features", {})
        if isinstance(app_features, dict) and "error" not in app_features:
            for screen, features in app_features.items():
                total_tests += 1
                elements_found = features.get("elements_found", {})
                if any(elements_found.values()):
                    passed_tests += 1
        
        # Calculate overall score
        if total_tests > 0:
            self.test_results["overall_score"] = (passed_tests / total_tests) * 100
        
        # Save results
        results_file = 'testing/real_app_build_and_test_results.json'
        os.makedirs('testing', exist_ok=True)
        if not os.path.exists(results_file):
            with open(results_file, 'w') as f:
                json.dump({}, f)
        with open(results_file, 'w') as f:
            json.dump(self.test_results, f, indent=2)
        
        # Print summary
        print(f"\n🎯 REAL APP BUILD AND TEST RESULTS")
        print("=" * 45)
        print(f"📊 Overall Score: {self.test_results['overall_score']:.1f}%")
        print(f"🔨 Build Status: {'✅ Success' if self.test_results['build_status'].get('success') else '❌ Failed'}")
        print(f"📱 Install Status: {'✅ Success' if self.test_results.get('install_status', {}).get('success') else '❌ Failed'}")
        
        # Navigation summary
        navigation_tests = self.test_results.get("navigation_test", {})
        if isinstance(navigation_tests, dict) and "error" not in navigation_tests:
            working_navigation = sum(1 for result in navigation_tests.values() 
                                   if result.get("success") and result.get("screen_changed"))
            print(f"🧭 Navigation: {working_navigation}/{len(navigation_tests)} screens working")
        
        # Feature summary
        app_features = self.test_results.get("app_features", {})
        if isinstance(app_features, dict) and "error" not in app_features:
            working_features = sum(1 for features in app_features.values() 
                                 if any(features.get("elements_found", {}).values()))
            print(f"🎯 Features: {working_features}/{len(app_features)} screens working")
        
        # UI analysis summary
        ui_analysis = self.test_results.get("ui_analysis", {})
        if isinstance(ui_analysis, dict) and "error" not in ui_analysis:
            print(f"🎨 UI Elements: {ui_analysis.get('total_elements', 0)} total, {ui_analysis.get('clickable_elements', 0)} clickable")
            print(f"🧭 Navigation: {len(ui_analysis.get('navigation_elements', []))} elements")
            print(f"🔘 Buttons: {len(ui_analysis.get('button_elements', []))} elements")
        
        print(f"\n📄 Detailed results saved to: testing/real_app_build_and_test_results.json")
        
        if self.test_results["overall_score"] >= 80:
            print(f"\n🎉 EXCELLENT! The BrainSpark app is working well!")
        elif self.test_results["overall_score"] >= 60:
            print(f"\n✅ GOOD! The BrainSpark app is mostly working!")
        else:
            print(f"\n⚠️ NEEDS IMPROVEMENT! The BrainSpark app needs fixes!")

    def _wait_for_emulator_boot(self):
        print("⌛ Waiting for emulator to boot...")
        for _ in range(30):  # Wait up to 5 min
            result = subprocess.run(['adb', '-s', self.vivo_device_id, 'shell', 'getprop', 'sys.boot_completed'], capture_output=True, text=True)
            if result.stdout.strip() == '1':
                print("✅ Emulator booted!")
                return True
            time.sleep(10)
        raise Exception("Emulator boot timeout")

def main():
    """Main function"""
    builder = RealAppBuilderAndTester()
    builder.build_and_test_real_app()

if __name__ == "__main__":
    main()
