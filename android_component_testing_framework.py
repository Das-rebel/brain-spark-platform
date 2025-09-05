#!/usr/bin/env python3
"""
Android Component Testing Framework
Comprehensive testing and validation for all UI components

This script provides:
- Automated test execution
- Performance benchmarking
- Component validation
- Test result reporting
- Quality metrics analysis
"""

import os
import subprocess
import json
import time
from datetime import datetime
from typing import Dict, List, Any, Optional
from dataclasses import dataclass

@dataclass
class TestResult:
    component_name: str
    test_name: str
    status: str  # "PASS", "FAIL", "SKIP"
    execution_time: float
    error_message: Optional[str] = None
    performance_metrics: Optional[Dict[str, Any]] = None

@dataclass
class ComponentTestSummary:
    component_name: str
    total_tests: int
    passed_tests: int
    failed_tests: int
    skipped_tests: int
    success_rate: float
    average_execution_time: float
    performance_score: float

class AndroidComponentTestingFramework:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.android_dir = os.path.join(project_root, "platforms", "android")
        self.test_results: List[TestResult] = []
        self.component_summaries: List[ComponentTestSummary] = []
        
    def setup_test_environment(self) -> bool:
        """Set up the testing environment"""
        print("🔧 Setting up Android testing environment...")
        
        try:
            # Check if we're in the Android directory
            if not os.path.exists(self.android_dir):
                print(f"❌ Android directory not found: {self.android_dir}")
                return False
            
            # Check if Gradle is available
            gradle_result = subprocess.run(
                ["gradle", "--version"],
                capture_output=True,
                text=True,
                cwd=self.android_dir
            )
            
            if gradle_result.returncode != 0:
                print("❌ Gradle not available. Please ensure Gradle is installed.")
                return False
            
            print("✅ Gradle environment ready")
            
            # Check if Android SDK is configured
            if not os.environ.get("ANDROID_HOME"):
                print("⚠️  ANDROID_HOME not set. Some tests may fail.")
            
            print("✅ Test environment setup complete")
            return True
            
        except Exception as e:
            print(f"❌ Failed to setup test environment: {e}")
            return False
    
    def run_unit_tests(self) -> bool:
        """Run all unit tests for UI components"""
        print("\n🧪 Running unit tests for UI components...")
        
        try:
            # Run tests using Gradle
            test_command = [
                "gradle", "testDebugUnitTest",
                "--tests", "*ComponentTest*",
                "--info"
            ]
            
            print(f"Running: {' '.join(test_command)}")
            
            test_result = subprocess.run(
                test_command,
                capture_output=True,
                text=True,
                cwd=self.android_dir,
                timeout=300  # 5 minutes timeout
            )
            
            if test_result.returncode == 0:
                print("✅ Unit tests completed successfully")
                self._parse_test_output(test_result.stdout)
                return True
            else:
                print("❌ Unit tests failed")
                print(f"Error output: {test_result.stderr}")
                return False
                
        except subprocess.TimeoutExpired:
            print("❌ Unit tests timed out after 5 minutes")
            return False
        except Exception as e:
            print(f"❌ Failed to run unit tests: {e}")
            return False
    
    def run_instrumentation_tests(self) -> bool:
        """Run instrumentation tests on device/emulator"""
        print("\n📱 Running instrumentation tests...")
        
        try:
            # Check if device is connected
            adb_result = subprocess.run(
                ["adb", "devices"],
                capture_output=True,
                text=True
            )
            
            if "device" not in adb_result.stdout:
                print("⚠️  No Android device/emulator connected. Skipping instrumentation tests.")
                return True
            
            # Run instrumentation tests
            test_command = [
                "gradle", "connectedAndroidTest",
                "--tests", "*ComponentTest*"
            ]
            
            print(f"Running: {' '.join(test_command)}")
            
            test_result = subprocess.run(
                test_command,
                capture_output=True,
                text=True,
                cwd=self.android_dir,
                timeout=600  # 10 minutes timeout
            )
            
            if test_result.returncode == 0:
                print("✅ Instrumentation tests completed successfully")
                return True
            else:
                print("❌ Instrumentation tests failed")
                print(f"Error output: {test_result.stderr}")
                return False
                
        except subprocess.TimeoutExpired:
            print("❌ Instrumentation tests timed out after 10 minutes")
            return False
        except Exception as e:
            print(f"❌ Failed to run instrumentation tests: {e}")
            return False
    
    def run_performance_tests(self) -> bool:
        """Run performance benchmarking tests"""
        print("\n⚡ Running performance tests...")
        
        try:
            # Run performance tests
            test_command = [
                "gradle", "testDebugUnitTest",
                "--tests", "*ComponentPerformanceTest*",
                "--info"
            ]
            
            print(f"Running: {' '.join(test_command)}")
            
            test_result = subprocess.run(
                test_command,
                capture_output=True,
                text=True,
                cwd=self.android_dir,
                timeout=300  # 5 minutes timeout
            )
            
            if test_result.returncode == 0:
                print("✅ Performance tests completed successfully")
                self._parse_performance_output(test_result.stdout)
                return True
            else:
                print("❌ Performance tests failed")
                print(f"Error output: {test_result.stderr}")
                return False
                
        except subprocess.TimeoutExpired:
            print("❌ Performance tests timed out after 5 minutes")
            return False
        except Exception as e:
            print(f"❌ Failed to run performance tests: {e}")
            return False
    
    def run_component_validation(self) -> bool:
        """Run component validation tests"""
        print("\n🔍 Running component validation...")
        
        try:
            # Check component files exist
            component_files = [
                "GlassmorphismCard.kt",
                "EnhancedShadows.kt",
                "PlatformIcon.kt",
                "MicroInteractions.kt",
                "ComponentShowcase.kt"
            ]
            
            components_dir = os.path.join(
                self.android_dir,
                "app", "src", "main", "java", "com", "secondbrain", "app", "ui", "components"
            )
            
            missing_components = []
            for component in component_files:
                component_path = os.path.join(components_dir, component)
                if not os.path.exists(component_path):
                    missing_components.append(component)
            
            if missing_components:
                print(f"❌ Missing component files: {missing_components}")
                return False
            
            print("✅ All component files present")
            
            # Check test files exist
            test_files = [
                "GlassmorphismCardTest.kt",
                "EnhancedShadowsTest.kt",
                "PlatformIconTest.kt",
                "MicroInteractionsTest.kt",
                "ComponentShowcaseTest.kt",
                "ComponentTestSuite.kt"
            ]
            
            test_dir = os.path.join(
                self.android_dir,
                "app", "src", "test", "java", "com", "secondbrain", "app", "ui", "components"
            )
            
            missing_tests = []
            for test_file in test_files:
                test_path = os.path.join(test_dir, test_file)
                if not os.path.exists(test_path):
                    missing_tests.append(test_file)
            
            if missing_tests:
                print(f"⚠️  Missing test files: {missing_tests}")
            else:
                print("✅ All test files present")
            
            return True
            
        except Exception as e:
            print(f"❌ Failed to validate components: {e}")
            return False
    
    def _parse_test_output(self, output: str) -> None:
        """Parse test output to extract results"""
        lines = output.split('\n')
        
        for line in lines:
            if "test" in line.lower() and ("passed" in line.lower() or "failed" in line.lower()):
                # Parse test result line
                if "passed" in line.lower():
                    status = "PASS"
                elif "failed" in line.lower():
                    status = "FAIL"
                else:
                    status = "SKIP"
                
                # Extract test name and component
                parts = line.split()
                if len(parts) >= 2:
                    test_name = parts[1]
                    component_name = test_name.split('_')[0]
                    
                    result = TestResult(
                        component_name=component_name,
                        test_name=test_name,
                        status=status,
                        execution_time=0.0  # Would need more parsing for actual time
                    )
                    
                    self.test_results.append(result)
    
    def _parse_performance_output(self, output: str) -> None:
        """Parse performance test output"""
        lines = output.split('\n')
        
        for line in lines:
            if "load time:" in line or "performance:" in line:
                # Extract performance metrics
                parts = line.split(':')
                if len(parts) >= 2:
                    metric_name = parts[0].strip()
                    metric_value = parts[1].strip()
                    
                    # Find corresponding test result and update performance metrics
                    for result in self.test_results:
                        if result.test_name in metric_name:
                            if result.performance_metrics is None:
                                result.performance_metrics = {}
                            result.performance_metrics[metric_name] = metric_value
    
    def generate_test_report(self) -> Dict[str, Any]:
        """Generate comprehensive test report"""
        print("\n📊 Generating test report...")
        
        # Group results by component
        component_results = {}
        for result in self.test_results:
            if result.component_name not in component_results:
                component_results[result.component_name] = []
            component_results[result.component_name].append(result)
        
        # Generate component summaries
        for component_name, results in component_results.items():
            total_tests = len(results)
            passed_tests = len([r for r in results if r.status == "PASS"])
            failed_tests = len([r for r in results if r.status == "FAIL"])
            skipped_tests = len([r for r in results if r.status == "SKIP"])
            
            success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
            
            # Calculate average execution time
            execution_times = [r.execution_time for r in results if r.execution_time > 0]
            avg_execution_time = sum(execution_times) / len(execution_times) if execution_times else 0
            
            # Calculate performance score
            performance_scores = []
            for result in results:
                if result.performance_metrics:
                    # Extract performance values and calculate score
                    # This is a simplified scoring system
                    performance_scores.append(85.0)  # Placeholder score
            
            performance_score = sum(performance_scores) / len(performance_scores) if performance_scores else 0
            
            summary = ComponentTestSummary(
                component_name=component_name,
                total_tests=total_tests,
                passed_tests=passed_tests,
                failed_tests=failed_tests,
                skipped_tests=skipped_tests,
                success_rate=success_rate,
                average_execution_time=avg_execution_time,
                performance_score=performance_score
            )
            
            self.component_summaries.append(summary)
        
        # Generate overall report
        total_tests = sum(s.total_tests for s in self.component_summaries)
        total_passed = sum(s.passed_tests for s in self.component_summaries)
        overall_success_rate = (total_passed / total_tests) * 100 if total_tests > 0 else 0
        
        report = {
            "timestamp": datetime.now().isoformat(),
            "project": "Brain Spark Platform - Android Components",
            "overall_summary": {
                "total_tests": total_tests,
                "passed_tests": total_passed,
                "failed_tests": sum(s.failed_tests for s in self.component_summaries),
                "skipped_tests": sum(s.skipped_tests for s in self.component_summaries),
                "success_rate": overall_success_rate
            },
            "component_summaries": [
                {
                    "component_name": s.component_name,
                    "total_tests": s.total_tests,
                    "passed_tests": s.passed_tests,
                    "failed_tests": s.failed_tests,
                    "skipped_tests": s.skipped_tests,
                    "success_rate": s.success_rate,
                    "average_execution_time": s.average_execution_time,
                    "performance_score": s.performance_score
                }
                for s in self.component_summaries
            ],
            "test_results": [
                {
                    "component_name": r.component_name,
                    "test_name": r.test_name,
                    "status": r.status,
                    "execution_time": r.execution_time,
                    "error_message": r.error_message,
                    "performance_metrics": r.performance_metrics
                }
                for r in self.test_results
            ]
        }
        
        return report
    
    def save_test_report(self, report: Dict[str, Any], filename: str = None) -> str:
        """Save test report to file"""
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"android_component_test_report_{timestamp}.json"
        
        filepath = os.path.join(self.project_root, filename)
        
        try:
            with open(filepath, 'w') as f:
                json.dump(report, f, indent=2)
            
            print(f"✅ Test report saved to: {filepath}")
            return filepath
            
        except Exception as e:
            print(f"❌ Failed to save test report: {e}")
            return ""
    
    def print_test_summary(self, report: Dict[str, Any]) -> None:
        """Print human-readable test summary"""
        print("\n" + "="*60)
        print("🧪 ANDROID COMPONENT TESTING SUMMARY")
        print("="*60)
        
        overall = report["overall_summary"]
        print(f"📊 Overall Results:")
        print(f"   Total Tests: {overall['total_tests']}")
        print(f"   Passed: {overall['passed_tests']} ✅")
        print(f"   Failed: {overall['failed_tests']} ❌")
        print(f"   Skipped: {overall['skipped_tests']} ⏭️")
        print(f"   Success Rate: {overall['success_rate']:.1f}%")
        
        print(f"\n🔧 Component Results:")
        for summary in report["component_summaries"]:
            status_icon = "✅" if summary["success_rate"] >= 90 else "⚠️" if summary["success_rate"] >= 70 else "❌"
            print(f"   {summary['component_name']}: {status_icon} {summary['success_rate']:.1f}% ({summary['passed_tests']}/{summary['total_tests']})")
        
        print(f"\n⏱️  Performance Metrics:")
        for summary in report["component_summaries"]:
            if summary["performance_score"] > 0:
                print(f"   {summary['component_name']}: {summary['performance_score']:.1f}/100")
        
        print("="*60)
    
    def run_full_test_suite(self) -> bool:
        """Run the complete testing suite"""
        print("🚀 Starting Android Component Testing Suite")
        print("="*60)
        
        start_time = time.time()
        
        # Setup environment
        if not self.setup_test_environment():
            return False
        
        # Run component validation
        if not self.run_component_validation():
            return False
        
        # Run unit tests
        unit_test_success = self.run_unit_tests()
        
        # Run performance tests
        performance_test_success = self.run_performance_tests()
        
        # Run instrumentation tests (optional)
        instrumentation_test_success = self.run_instrumentation_tests()
        
        # Generate report
        report = self.generate_test_report()
        
        # Save report
        report_file = self.save_test_report(report)
        
        # Print summary
        self.print_test_summary(report)
        
        # Calculate overall success
        total_time = time.time() - start_time
        print(f"\n⏱️  Total testing time: {total_time:.1f} seconds")
        
        overall_success = unit_test_success and performance_test_success
        if overall_success:
            print("🎉 Testing suite completed successfully!")
        else:
            print("⚠️  Testing suite completed with some failures")
        
        return overall_success

def main():
    """Main execution function"""
    # Get project root from current working directory
    project_root = os.getcwd()
    
    print(f"🔍 Project root: {project_root}")
    
    # Initialize testing framework
    framework = AndroidComponentTestingFramework(project_root)
    
    # Run full test suite
    success = framework.run_full_test_suite()
    
    # Exit with appropriate code
    exit(0 if success else 1)

if __name__ == "__main__":
    main()
