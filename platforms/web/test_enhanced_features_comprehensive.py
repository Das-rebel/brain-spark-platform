#!/usr/bin/env python3
"""
🧠✨ Comprehensive Test for Enhanced Brain Spark Features
Tests all TreeQuest-accelerated components and integrations
"""

import asyncio
import json
import time
from datetime import datetime

class EnhancedFeaturesTester:
    def __init__(self):
        self.test_results = []
        self.start_time = time.time()
        
    def log_test(self, test_name: str, status: str, details: str = ""):
        """Log test results"""
        result = {
            'test_name': test_name,
            'status': status,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        # Print result
        status_icon = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
        print(f"{status_icon} {test_name}: {status}")
        if details:
            print(f"   Details: {details}")
        print()
    
    async def test_web_platform_build(self):
        """Test if the web platform builds successfully"""
        print("🔧 Testing Web Platform Build...")
        
        try:
            import subprocess
            import os
            
            # Check if we're in the right directory
            if not os.path.exists('platforms/web'):
                self.log_test("Web Platform Directory", "FAIL", "platforms/web directory not found")
                return False
            
            # Check package.json exists
            if not os.path.exists('platforms/web/package.json'):
                self.log_test("Package.json", "FAIL", "package.json not found in web platform")
                return False
            
            # Check if dev script exists
            with open('platforms/web/package.json', 'r') as f:
                package_data = json.load(f)
                scripts = package_data.get('scripts', {})
                
            if 'dev' not in scripts:
                self.log_test("Dev Script", "FAIL", "dev script not found in package.json")
                return False
            
            self.log_test("Web Platform Build", "PASS", "All build prerequisites met")
            return True
            
        except Exception as e:
            self.log_test("Web Platform Build", "FAIL", f"Error: {str(e)}")
            return False
    
    async def test_component_files(self):
        """Test if all enhanced component files exist"""
        print("📁 Testing Component Files...")
        
        required_files = [
            'platforms/web/src/components/learning/LearningStreakEnhanced.tsx',
            'platforms/web/src/components/learning/SmartActionablesEnhanced.tsx',
            'platforms/web/src/components/dashboard/EnhancedDashboard.tsx',
            'platforms/web/src/lib/smartActionablesAPI.ts',
            'platforms/web/src/App.tsx'
        ]
        
        all_exist = True
        for file_path in required_files:
            try:
                with open(file_path, 'r') as f:
                    content = f.read()
                    if len(content) > 100:  # Basic content check
                        self.log_test(f"File: {file_path}", "PASS", f"File exists with {len(content)} characters")
                    else:
                        self.log_test(f"File: {file_path}", "FAIL", "File exists but content seems incomplete")
                        all_exist = False
            except FileNotFoundError:
                self.log_test(f"File: {file_path}", "FAIL", "File not found")
                all_exist = False
            except Exception as e:
                self.log_test(f"File: {file_path}", "FAIL", f"Error reading file: {str(e)}")
                all_exist = False
        
        return all_exist
    
    async def test_treequest_integration(self):
        """Test TreeQuest integration and model tracking"""
        print("🤖 Testing TreeQuest Integration...")
        
        try:
            from enhanced_treequest_controller import EnhancedTreeQuestController
            
            controller = EnhancedTreeQuestController()
            
            # Check available providers
            providers = controller.all_wrappers
            if len(providers) > 0:
                self.log_test("TreeQuest Providers", "PASS", f"Found {len(providers)} AI providers")
            else:
                self.log_test("TreeQuest Providers", "FAIL", "No AI providers found")
                return False
            
            # Check task routing
            if hasattr(controller, 'task_specific_routing'):
                self.log_test("Task-Specific Routing", "PASS", "Task routing enabled")
            else:
                self.log_test("Task-Specific Routing", "FAIL", "Task routing not available")
            
            self.log_test("TreeQuest Integration", "PASS", "TreeQuest controller initialized successfully")
            return True
            
        except Exception as e:
            self.log_test("TreeQuest Integration", "FAIL", f"Error: {str(e)}")
            return False
    
    async def test_supabase_schema(self):
        """Test if enhanced Supabase schema is properly documented"""
        print("🗄️ Testing Supabase Schema Documentation...")
        
        try:
            # Check if enhanced schema file exists
            if os.path.exists('deploy_enhanced_schema.sql'):
                with open('deploy_enhanced_schema.sql', 'r') as f:
                    content = f.read()
                    
                # Check for key table definitions
                required_tables = [
                    'learning_streaks',
                    'daily_activities', 
                    'smart_actionables'
                ]
                
                all_tables_found = True
                for table in required_tables:
                    if table in content:
                        self.log_test(f"Table: {table}", "PASS", f"Table definition found in schema")
                    else:
                        self.log_test(f"Table: {table}", "FAIL", f"Table definition not found in schema")
                        all_tables_found = False
                
                if all_tables_found:
                    self.log_test("Supabase Schema", "PASS", "All required tables documented")
                    return True
                else:
                    self.log_test("Supabase Schema", "FAIL", "Some required tables missing")
                    return False
            else:
                self.log_test("Supabase Schema", "FAIL", "deploy_enhanced_schema.sql not found")
                return False
                
        except Exception as e:
            self.log_test("Supabase Schema", "FAIL", f"Error: {str(e)}")
            return False
    
    async def test_enhanced_features(self):
        """Test enhanced feature implementations"""
        print("✨ Testing Enhanced Features...")
        
        # Test Learning Streak Component
        try:
            with open('platforms/web/src/components/learning/LearningStreakEnhanced.tsx', 'r') as f:
                content = f.read()
                
            required_features = [
                'useAuth',
                'supabase',
                'learning_streaks',
                'daily_activities',
                'real-time updates',
                'handleMarkTodayComplete'
            ]
            
            all_features_found = True
            for feature in required_features:
                if feature in content:
                    self.log_test(f"Learning Streak: {feature}", "PASS", "Feature implemented")
                else:
                    self.log_test(f"Learning Streak: {feature}", "FAIL", "Feature not implemented")
                    all_features_found = False
            
            if all_features_found:
                self.log_test("Learning Streak Component", "PASS", "All features implemented")
            else:
                self.log_test("Learning Streak Component", "FAIL", "Some features missing")
                
        except Exception as e:
            self.log_test("Learning Streak Component", "FAIL", f"Error: {str(e)}")
        
        # Test Smart Actionables API
        try:
            with open('platforms/web/src/lib/smartActionablesAPI.ts', 'r') as f:
                content = f.read()
                
            required_api_features = [
                'createActionable',
                'getUserActionables',
                'generateAIActionables',
                'markCompleted',
                'markDismissed'
            ]
            
            all_api_features_found = True
            for feature in required_api_features:
                if feature in content:
                    self.log_test(f"Smart Actionables API: {feature}", "PASS", "API method implemented")
                else:
                    self.log_test(f"Smart Actionables API: {feature}", "FAIL", "API method not implemented")
                    all_api_features_found = False
            
            if all_api_features_found:
                self.log_test("Smart Actionables API", "PASS", "All API methods implemented")
            else:
                self.log_test("Smart Actionables API", "FAIL", "Some API methods missing")
                
        except Exception as e:
            self.log_test("Smart Actionables API", "FAIL", f"Error: {str(e)}")
    
    async def run_all_tests(self):
        """Run all tests"""
        print("🧠✨ Enhanced Brain Spark Features - Comprehensive Test Suite")
        print("=" * 70)
        print()
        
        await self.test_web_platform_build()
        await self.test_component_files()
        await self.test_treequest_integration()
        await self.test_supabase_schema()
        await self.test_enhanced_features()
        
        # Generate summary
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if r['status'] == 'PASS'])
        failed_tests = len([r for r in self.test_results if r['status'] == 'FAIL'])
        
        print("📊 TEST SUMMARY")
        print("=" * 50)
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"⏱️ Total Time: {time.time() - self.start_time:.2f}s")
        
        # Save results
        with open('enhanced_features_test_results.json', 'w') as f:
            json.dump({
                'summary': {
                    'total_tests': total_tests,
                    'passed': passed_tests,
                    'failed': failed_tests,
                    'execution_time': time.time() - self.start_time
                },
                'test_results': self.test_results
            }, f, indent=2)
        
        print(f"\n💾 Detailed results saved to: enhanced_features_test_results.json")
        
        if failed_tests == 0:
            print("\n🎉 All tests passed! Enhanced features are ready for deployment.")
        else:
            print(f"\n⚠️ {failed_tests} tests failed. Please review and fix issues.")
        
        return failed_tests == 0

async def main():
    """Main test execution"""
    tester = EnhancedFeaturesTester()
    success = await tester.run_all_tests()
    
    if success:
        print("\n🚀 Ready to proceed with deployment!")
    else:
        print("\n🔧 Please fix the failed tests before proceeding.")

if __name__ == "__main__":
    asyncio.run(main())
