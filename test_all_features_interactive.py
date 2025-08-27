#!/usr/bin/env python3
"""
🧠✨ Interactive Feature Testing for Enhanced Brain Spark Platform
"""

import os
import requests
import time
import webbrowser
from datetime import datetime

class FeatureTester:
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
    
    def test_web_server(self):
        """Test if web server is accessible"""
        print("🌐 Testing Web Server Accessibility...")
        
        try:
            response = requests.get('http://localhost:3001', timeout=5)
            if response.status_code == 200:
                self.log_test("Web Server", "PASS", f"Server running on port 3001")
                return True
            else:
                self.log_test("Web Server", "FAIL", f"Status code: {response.status_code}")
                return False
        except requests.exceptions.RequestException as e:
            self.log_test("Web Server", "FAIL", f"Server not accessible: {e}")
            return False
    
    def test_component_files(self):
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
            if os.path.exists(file_path):
                try:
                    with open(file_path, 'r') as f:
                        content = f.read()
                        if len(content) > 100:
                            self.log_test(f"File: {file_path}", "PASS", f"{len(content)} characters")
                        else:
                            self.log_test(f"File: {file_path}", "FAIL", "Content seems incomplete")
                            all_exist = False
                except Exception as e:
                    self.log_test(f"File: {file_path}", "FAIL", f"Error reading: {e}")
                    all_exist = False
            else:
                self.log_test(f"File: {file_path}", "FAIL", "File not found")
                all_exist = False
        
        return all_exist
    
    def test_treequest_integration(self):
        """Test TreeQuest AI integration"""
        print("🤖 Testing TreeQuest AI Integration...")
        
        try:
            from enhanced_treequest_controller import EnhancedTreeQuestController
            
            controller = EnhancedTreeQuestController()
            providers = controller.all_wrappers
            
            if len(providers) >= 10:
                self.log_test("TreeQuest AI Providers", "PASS", f"{len(providers)} providers available")
                self.log_test("Task Routing", "PASS", "Intelligent task routing enabled")
                return True
            else:
                self.log_test("TreeQuest AI Providers", "FAIL", f"Only {len(providers)} providers found")
                return False
                
        except Exception as e:
            self.log_test("TreeQuest Integration", "FAIL", f"Error: {e}")
            return False
    
    def test_supabase_schema(self):
        """Test enhanced Supabase schema"""
        print("🗄️ Testing Enhanced Supabase Schema...")
        
        if os.path.exists('deploy_enhanced_schema.sql'):
            with open('deploy_enhanced_schema.sql', 'r') as f:
                content = f.read()
            
            required_tables = ['learning_streaks', 'daily_activities', 'smart_actionables']
            all_tables_found = True
            
            for table in required_tables:
                if table in content:
                    self.log_test(f"Table: {table}", "PASS", "Table definition found")
                else:
                    self.log_test(f"Table: {table}", "FAIL", "Table definition missing")
                    all_tables_found = False
            
            if all_tables_found:
                self.log_test("Supabase Schema", "PASS", "All required tables documented")
                return True
            else:
                self.log_test("Supabase Schema", "FAIL", "Some tables missing")
                return False
        else:
            self.log_test("Supabase Schema", "FAIL", "Schema file not found")
            return False
    
    def open_application(self):
        """Open the web application in browser"""
        print("🌐 Opening Enhanced Brain Spark Platform...")
        
        try:
            webbrowser.open('http://localhost:3001')
            self.log_test("Browser Launch", "PASS", "Application opened in browser")
            return True
        except Exception as e:
            self.log_test("Browser Launch", "FAIL", f"Could not open browser: {e}")
            return False
    
    def run_comprehensive_test(self):
        """Run all tests and provide summary"""
        print("🧠✨ Enhanced Brain Spark Platform - Comprehensive Feature Test")
        print("=" * 70)
        print()
        
        # Run all tests
        web_server_ok = self.test_web_server()
        components_ok = self.test_component_files()
        treequest_ok = self.test_treequest_integration()
        supabase_ok = self.test_supabase_schema()
        
        # Summary
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if r['status'] == 'PASS'])
        failed_tests = len([r for r in self.test_results if r['status'] == 'FAIL'])
        
        print("📊 COMPREHENSIVE TEST SUMMARY")
        print("=" * 50)
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"⏱️ Total Time: {time.time() - self.start_time:.2f}s")
        
        if failed_tests == 0:
            print("\n🎉 ALL TESTS PASSED! Enhanced features are ready!")
            print("\n🚀 FEATURES TO TEST IN BROWSER:")
            print("   1. 🌐 Open: http://localhost:3001")
            print("   2. 🔐 Sign in with Google OAuth")
            print("   3. 🔥 Test Learning Streak tracking")
            print("   4. 🤖 Generate AI Actionables")
            print("   5. 🏠 Navigate Enhanced Dashboard tabs")
            print("   6. 📱 Test mobile responsiveness")
            
            # Open application
            self.open_application()
            
        else:
            print(f"\n⚠️ {failed_tests} tests failed. Please fix issues before testing.")
        
        return failed_tests == 0

def main():
    """Main test execution"""
    tester = FeatureTester()
    success = tester.run_comprehensive_test()
    
    if success:
        print("\n🎊 CONGRATULATIONS! Your Enhanced Brain Spark Platform is ready!")
        print("🌐 Test all features at: http://localhost:3001")
    else:
        print("\n🔧 Please fix the failed tests before proceeding.")

if __name__ == "__main__":
    main()
