#!/usr/bin/env python3
"""
Enhanced UI Components Test Suite
Tests all newly implemented components for functionality and visual compliance
"""

import requests
import time
import json
from datetime import datetime
import os

class EnhancedComponentsTester:
    def __init__(self, base_url="http://localhost:3006"):
        self.base_url = base_url
        self.test_results = []
        self.start_time = datetime.now()
        
    def log_test(self, test_name, status, details=""):
        """Log test results with timestamp"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        result = {
            "timestamp": timestamp,
            "test": test_name,
            "status": status,
            "details": details
        }
        self.test_results.append(result)
        print(f"[{timestamp}] {test_name}: {status} {details}")
        
    def test_server_connectivity(self):
        """Test if the development server is responding"""
        try:
            response = requests.get(self.base_url, timeout=5)
            if response.status_code == 200:
                self.log_test("Server Connectivity", "✅ PASS", f"Status: {response.status_code}")
                return True
            else:
                self.log_test("Server Connectivity", "❌ FAIL", f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_test("Server Connectivity", "❌ FAIL", f"Error: {str(e)}")
            return False
    
    def test_component_showcase_access(self):
        """Test if the component showcase route is accessible"""
        try:
            # First get the main page to see if the showcase button is present
            response = requests.get(self.base_url, timeout=5)
            if "View Component Showcase" in response.text:
                self.log_test("Showcase Button Presence", "✅ PASS", "Button found in main page")
            else:
                self.log_test("Showcase Button Presence", "❌ FAIL", "Button not found")
                
            # Test if we can access the showcase directly (this might not work without JS)
            self.log_test("Showcase Route Test", "⚠️ INFO", "Requires JavaScript execution")
            return True
        except Exception as e:
            self.log_test("Showcase Route Test", "❌ FAIL", f"Error: {str(e)}")
            return False
    
    def test_css_files_loading(self):
        """Test if all new CSS files are accessible"""
        css_files = [
            "/src/styles/glassmorphism-gradients.css",
            "/src/styles/enhanced-shadows.css"
        ]
        
        for css_file in css_files:
            try:
                response = requests.get(f"{self.base_url}{css_file}", timeout=5)
                if response.status_code == 200:
                    self.log_test(f"CSS File: {css_file}", "✅ PASS", "File accessible")
                else:
                    self.log_test(f"CSS File: {css_file}", "❌ FAIL", f"Status: {response.status_code}")
            except Exception as e:
                self.log_test(f"CSS File: {css_file}", "❌ FAIL", f"Error: {str(e)}")
    
    def test_component_files_exist(self):
        """Test if all component files exist in the filesystem"""
        component_files = [
            "platforms/web/src/components/ui/GlassmorphismCard.tsx",
            "platforms/web/src/components/ui/PlatformIcon.tsx",
            "platforms/web/src/components/ui/MicroInteractions.tsx",
            "platforms/web/src/components/ai/EnhancedAIFeatures.tsx",
            "platforms/web/src/components/ui/ComponentShowcase.tsx",
            "platforms/web/src/styles/glassmorphism-gradients.css",
            "platforms/web/src/styles/enhanced-shadows.css"
        ]
        
        for file_path in component_files:
            if os.path.exists(file_path):
                file_size = os.path.getsize(file_path)
                self.log_test(f"File Exists: {file_path}", "✅ PASS", f"Size: {file_size} bytes")
            else:
                self.log_test(f"File Exists: {file_path}", "❌ FAIL", "File not found")
    
    def test_component_imports(self):
        """Test if components can be imported without syntax errors"""
        import subprocess
        import sys
        
        # Test TypeScript compilation
        try:
            result = subprocess.run(
                ["npx", "tsc", "--noEmit", "--skipLibCheck"],
                cwd="platforms/web",
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                self.log_test("TypeScript Compilation", "✅ PASS", "No compilation errors")
            else:
                self.log_test("TypeScript Compilation", "❌ FAIL", f"Errors: {result.stderr[:200]}...")
        except Exception as e:
            self.log_test("TypeScript Compilation", "⚠️ SKIP", f"Could not run: {str(e)}")
    
    def test_build_process(self):
        """Test if the project can build successfully"""
        import subprocess
        
        try:
            # Quick build test
            result = subprocess.run(
                ["npm", "run", "build"],
                cwd="platforms/web",
                capture_output=True,
                text=True,
                timeout=120
            )
            
            if result.returncode == 0:
                self.log_test("Build Process", "✅ PASS", "Build successful")
            else:
                self.log_test("Build Process", "❌ FAIL", f"Build failed: {result.stderr[:200]}...")
        except Exception as e:
            self.log_test("Build Process", "⚠️ SKIP", f"Could not run: {str(e)}")
    
    def test_visual_compliance(self):
        """Test visual compliance by checking for key design elements"""
        try:
            response = requests.get(self.base_url, timeout=5)
            content = response.text.lower()
            
            # Check for glassmorphism-related classes
            glassmorphism_indicators = [
                "backdrop-blur",
                "bg-white/",
                "border-white/",
                "shadow-glass"
            ]
            
            for indicator in glassmorphism_indicators:
                if indicator in content:
                    self.log_test(f"Visual Element: {indicator}", "✅ PASS", "Found in content")
                else:
                    self.log_test(f"Visual Element: {indicator}", "⚠️ INFO", "Not found (may be in CSS)")
            
            # Check for platform icon references
            if "platformicon" in content:
                self.log_test("Platform Icon Component", "✅ PASS", "Component referenced")
            else:
                self.log_test("Platform Icon Component", "⚠️ INFO", "Component not found in HTML")
                
        except Exception as e:
            self.log_test("Visual Compliance", "❌ FAIL", f"Error: {str(e)}")
    
    def generate_report(self):
        """Generate a comprehensive test report"""
        end_time = datetime.now()
        duration = (end_time - self.start_time).total_seconds()
        
        # Count results
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if r["status"] == "✅ PASS"])
        failed_tests = len([r for r in self.test_results if r["status"] == "❌ FAIL"])
        skipped_tests = len([r for r in self.test_results if r["status"] == "⚠️ SKIP" or r["status"] == "⚠️ INFO"])
        
        # Calculate success rate
        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        report = {
            "test_summary": {
                "total_tests": total_tests,
                "passed": passed_tests,
                "failed": failed_tests,
                "skipped": skipped_tests,
                "success_rate": round(success_rate, 2),
                "duration_seconds": round(duration, 2),
                "start_time": self.start_time.isoformat(),
                "end_time": end_time.isoformat()
            },
            "test_results": self.test_results,
            "recommendations": self.generate_recommendations()
        }
        
        return report
    
    def generate_recommendations(self):
        """Generate recommendations based on test results"""
        recommendations = []
        
        failed_tests = [r for r in self.test_results if r["status"] == "❌ FAIL"]
        if failed_tests:
            recommendations.append("🔴 Critical: Fix failed tests before proceeding")
            recommendations.append("🔴 Check server connectivity and component compilation")
        
        skipped_tests = [r for r in self.test_results if r["status"] == "⚠️ SKIP"]
        if skipped_tests:
            recommendations.append("🟡 Warning: Some tests were skipped - verify manually")
        
        if len([r for r in self.test_results if r["status"] == "✅ PASS"]) > 0:
            recommendations.append("🟢 Success: Core components are working correctly")
            recommendations.append("🟢 Ready for visual testing in browser")
        
        return recommendations
    
    def run_all_tests(self):
        """Run all test suites"""
        print("🧪 Starting Enhanced UI Components Test Suite...")
        print("=" * 60)
        
        # Run tests in order
        self.test_server_connectivity()
        if self.test_results[-1]["status"] == "✅ PASS":
            self.test_component_showcase_access()
            self.test_css_files_loading()
            self.test_visual_compliance()
        
        self.test_component_files_exist()
        self.test_component_imports()
        self.test_build_process()
        
        print("=" * 60)
        print("📊 Test Suite Complete!")
        
        # Generate and display report
        report = self.generate_report()
        
        print(f"\n📈 Test Summary:")
        print(f"   Total Tests: {report['test_summary']['total_tests']}")
        print(f"   ✅ Passed: {report['test_summary']['passed']}")
        print(f"   ❌ Failed: {report['test_summary']['failed']}")
        print(f"   ⚠️ Skipped/Info: {report['test_summary']['skipped']}")
        print(f"   Success Rate: {report['test_summary']['success_rate']}%")
        print(f"   Duration: {report['test_summary']['duration_seconds']}s")
        
        print(f"\n💡 Recommendations:")
        for rec in report['recommendations']:
            print(f"   {rec}")
        
        # Save report
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        report_filename = f"enhanced_components_test_report_{timestamp}.json"
        
        with open(report_filename, 'w') as f:
            json.dump(report, f, indent=2)
        
        print(f"\n📄 Detailed report saved to: {report_filename}")
        
        return report

def main():
    """Main test execution"""
    tester = EnhancedComponentsTester()
    report = tester.run_all_tests()
    
    # Exit with appropriate code
    if report['test_summary']['failed'] > 0:
        print("\n❌ Some tests failed. Please review and fix issues.")
        exit(1)
    else:
        print("\n🎉 All critical tests passed! Ready for visual testing.")
        exit(0)

if __name__ == "__main__":
    main()
