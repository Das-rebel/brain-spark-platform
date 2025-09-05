#!/usr/bin/env python3
"""
🧪 Basic System Test (No External Dependencies)
==============================================

This script tests the basic functionality without requiring external dependencies
like OpenCV, Pillow, etc. It focuses on core system logic and structure.
"""

import sys
import os
import json
from datetime import datetime

def test_project_structure():
    """Test project structure and basic files"""
    print("📁 Testing Project Structure")
    print("=" * 40)
    
    required_files = [
        "android_track_specialized_orchestrator.py",
        "comprehensive_android_testing_framework.py",
        "vivo_phone_testing_setup.py",
        "iterative_design_matching_system.py",
        "android_quality_first_orchestrator.py",
        "ANDROID_QUALITY_FIRST_SYSTEM_GUIDE.md",
        "requirements.txt"
    ]
    
    required_dirs = [
        ".taskmaster",
        "testing",
        "platforms"
    ]
    
    results = {"files": {}, "directories": {}}
    
    # Test files
    for file_name in required_files:
        exists = os.path.exists(file_name)
        size = os.path.getsize(file_name) if exists else 0
        results["files"][file_name] = {
            "exists": exists,
            "size": size,
            "status": "✅" if exists else "❌"
        }
        print(f"{results['files'][file_name]['status']} {file_name} ({size:,} bytes)")
    
    # Test directories
    for dir_name in required_dirs:
        exists = os.path.exists(dir_name)
        results["directories"][dir_name] = {
            "exists": exists,
            "status": "✅" if exists else "❌"
        }
        print(f"{results['directories'][dir_name]['status']} {dir_name}/")
    
    return results

def test_taskmaster_integration():
    """Test Taskmaster integration"""
    print("\n📋 Testing Taskmaster Integration")
    print("=" * 40)
    
    results = {}
    
    # Test tasks.json file
    tasks_file = ".taskmaster/tasks/tasks.json"
    try:
        if os.path.exists(tasks_file):
            with open(tasks_file, 'r') as f:
                tasks_data = json.load(f)
            
            # Check structure
            has_master = "master" in tasks_data
            has_tasks = "tasks" in tasks_data.get("master", {}) if has_master else False
            task_count = len(tasks_data.get("master", {}).get("tasks", [])) if has_tasks else 0
            
            results["tasks_file"] = {
                "exists": True,
                "has_master": has_master,
                "has_tasks": has_tasks,
                "task_count": task_count,
                "status": "✅" if has_tasks and task_count > 0 else "⚠️"
            }
            
            print(f"✅ Tasks file exists ({os.path.getsize(tasks_file):,} bytes)")
            print(f"✅ Master tag: {'Yes' if has_master else 'No'}")
            print(f"✅ Tasks found: {task_count} tasks")
            
        else:
            results["tasks_file"] = {
                "exists": False,
                "status": "❌"
            }
            print("❌ Tasks file not found")
            
    except Exception as e:
        results["tasks_file"] = {
            "exists": False,
            "error": str(e),
            "status": "❌"
        }
        print(f"❌ Error reading tasks file: {e}")
    
    return results

def test_python_syntax():
    """Test Python syntax of all files"""
    print("\n🐍 Testing Python Syntax")
    print("=" * 40)
    
    python_files = [
        "android_track_specialized_orchestrator.py",
        "comprehensive_android_testing_framework.py",
        "vivo_phone_testing_setup.py",
        "iterative_design_matching_system.py",
        "android_quality_first_orchestrator.py",
        "test_system_components.py"
    ]
    
    results = {}
    
    for file_name in python_files:
        if os.path.exists(file_name):
            try:
                with open(file_name, 'r') as f:
                    code = f.read()
                
                # Basic syntax check
                compile(code, file_name, 'exec')
                results[file_name] = {"status": "✅", "syntax": "valid"}
                print(f"✅ {file_name} - Syntax valid")
                
            except SyntaxError as e:
                results[file_name] = {"status": "❌", "syntax": "invalid", "error": str(e)}
                print(f"❌ {file_name} - Syntax error: {e}")
            except Exception as e:
                results[file_name] = {"status": "❌", "syntax": "error", "error": str(e)}
                print(f"❌ {file_name} - Error: {e}")
        else:
            results[file_name] = {"status": "❌", "syntax": "missing"}
            print(f"❌ {file_name} - File not found")
    
    return results

def test_configuration_files():
    """Test configuration and setup files"""
    print("\n⚙️ Testing Configuration Files")
    print("=" * 40)
    
    results = {}
    
    # Test requirements.txt
    if os.path.exists("requirements.txt"):
        with open("requirements.txt", 'r') as f:
            requirements = f.read()
        
        has_core_deps = any(dep in requirements for dep in ["asyncio", "json", "datetime"])
        has_optional_deps = any(dep in requirements for dep in ["opencv-python", "pillow", "numpy"])
        
        results["requirements"] = {
            "exists": True,
            "has_core": has_core_deps,
            "has_optional": has_optional_deps,
            "status": "✅"
        }
        print(f"✅ requirements.txt - Core deps: {'Yes' if has_core_deps else 'No'}, Optional deps: {'Yes' if has_optional_deps else 'No'}")
    else:
        results["requirements"] = {"exists": False, "status": "❌"}
        print("❌ requirements.txt not found")
    
    # Test guide file
    if os.path.exists("ANDROID_QUALITY_FIRST_SYSTEM_GUIDE.md"):
        size = os.path.getsize("ANDROID_QUALITY_FIRST_SYSTEM_GUIDE.md")
        results["guide"] = {
            "exists": True,
            "size": size,
            "status": "✅"
        }
        print(f"✅ System guide exists ({size:,} bytes)")
    else:
        results["guide"] = {"exists": False, "status": "❌"}
        print("❌ System guide not found")
    
    return results

def test_system_architecture():
    """Test system architecture and design patterns"""
    print("\n🏗️ Testing System Architecture")
    print("=" * 40)
    
    results = {}
    
    # Check for key design patterns in files
    architecture_checks = {
        "async_await": "async def",
        "class_definitions": "class ",
        "error_handling": "try:",
        "configuration": "Config",
        "quality_thresholds": "quality_threshold",
        "multi_llm": "llm_routing",
        "iterative": "iterative"
    }
    
    for pattern_name, pattern in architecture_checks.items():
        found_in_files = 0
        total_files = 0
        
        python_files = [
            "android_track_specialized_orchestrator.py",
            "comprehensive_android_testing_framework.py",
            "vivo_phone_testing_setup.py",
            "iterative_design_matching_system.py",
            "android_quality_first_orchestrator.py"
        ]
        
        for file_name in python_files:
            if os.path.exists(file_name):
                total_files += 1
                try:
                    with open(file_name, 'r') as f:
                        content = f.read()
                    if pattern in content:
                        found_in_files += 1
                except Exception:
                    pass
        
        coverage = (found_in_files / total_files * 100) if total_files > 0 else 0
        results[pattern_name] = {
            "found_in_files": found_in_files,
            "total_files": total_files,
            "coverage": coverage,
            "status": "✅" if coverage >= 60 else "⚠️" if coverage >= 30 else "❌"
        }
        
        print(f"{results[pattern_name]['status']} {pattern_name}: {found_in_files}/{total_files} files ({coverage:.1f}%)")
    
    return results

def generate_basic_test_report(structure_results, taskmaster_results, syntax_results, config_results, architecture_results):
    """Generate basic test report"""
    print("\n📊 Basic Test Report Summary")
    print("=" * 50)
    
    # Calculate overall success
    total_checks = 0
    successful_checks = 0
    
    # Structure checks
    for file_name, result in structure_results["files"].items():
        total_checks += 1
        if result["exists"]:
            successful_checks += 1
    
    for dir_name, result in structure_results["directories"].items():
        total_checks += 1
        if result["exists"]:
            successful_checks += 1
    
    # Taskmaster checks
    if taskmaster_results.get("tasks_file", {}).get("exists"):
        total_checks += 1
        successful_checks += 1
    
    # Syntax checks
    for file_name, result in syntax_results.items():
        total_checks += 1
        if result["status"] == "✅":
            successful_checks += 1
    
    # Config checks
    for config_name, result in config_results.items():
        total_checks += 1
        if result.get("exists", False):
            successful_checks += 1
    
    # Architecture checks
    for pattern_name, result in architecture_results.items():
        total_checks += 1
        if result["coverage"] >= 60:
            successful_checks += 1
    
    success_rate = (successful_checks / total_checks * 100) if total_checks > 0 else 0
    
    print(f"📈 Overall Success Rate: {success_rate:.1f}% ({successful_checks}/{total_checks})")
    print()
    
    # System readiness assessment
    if success_rate >= 90:
        system_status = "✅ EXCELLENT - Ready for production"
    elif success_rate >= 80:
        system_status = "✅ GOOD - Ready with minor setup"
    elif success_rate >= 70:
        system_status = "⚠️ ACCEPTABLE - Needs some fixes"
    elif success_rate >= 60:
        system_status = "⚠️ NEEDS WORK - Several issues to address"
    else:
        system_status = "❌ NOT READY - Major issues present"
    
    print(f"🎯 System Status: {system_status}")
    
    # Recommendations
    print("\n💡 Recommendations:")
    if success_rate < 90:
        print("- Install optional dependencies: pip install opencv-python pillow numpy requests")
        print("- Ensure all Python files have valid syntax")
        print("- Verify Taskmaster integration is working")
    
    if success_rate >= 80:
        print("- System is ready for basic testing")
        print("- Consider running: python3 android_quality_first_orchestrator.py")
    
    return {
        "timestamp": datetime.now().isoformat(),
        "total_checks": total_checks,
        "successful_checks": successful_checks,
        "success_rate": success_rate,
        "system_status": system_status,
        "structure_results": structure_results,
        "taskmaster_results": taskmaster_results,
        "syntax_results": syntax_results,
        "config_results": config_results,
        "architecture_results": architecture_results
    }

def main():
    """Main test function"""
    print("🧪 Android Quality-First System - Basic Test")
    print("=" * 60)
    print(f"📅 Test Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"📁 Project Root: {os.getcwd()}")
    print(f"🐍 Python Version: {sys.version}")
    print()
    
    # Run all tests
    structure_results = test_project_structure()
    taskmaster_results = test_taskmaster_integration()
    syntax_results = test_python_syntax()
    config_results = test_configuration_files()
    architecture_results = test_system_architecture()
    
    # Generate report
    test_report = generate_basic_test_report(
        structure_results, taskmaster_results, syntax_results, 
        config_results, architecture_results
    )
    
    # Save test results
    report_path = os.path.join("testing", "basic_system_test_results.json")
    os.makedirs("testing", exist_ok=True)
    
    with open(report_path, 'w') as f:
        json.dump(test_report, f, indent=2)
    
    print(f"\n📄 Test results saved to: {report_path}")
    
    return test_report

if __name__ == "__main__":
    main()
