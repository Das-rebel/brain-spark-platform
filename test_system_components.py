#!/usr/bin/env python3
"""
🧪 System Components Test Script
===============================

This script tests the basic functionality of all system components
to ensure they can be imported and initialized properly.
"""

import sys
import os
import asyncio
from datetime import datetime

def test_imports():
    """Test importing all system components"""
    print("🔍 Testing System Component Imports")
    print("=" * 50)
    
    components = [
        ("android_track_specialized_orchestrator", "AndroidTrackSpecializedOrchestrator"),
        ("comprehensive_android_testing_framework", "ComprehensiveAndroidTestingFramework"),
        ("vivo_phone_testing_setup", "VivoPhoneTestingEnvironment"),
        ("iterative_design_matching_system", "IterativeDesignMatchingSystem"),
        ("android_quality_first_orchestrator", "AndroidQualityFirstOrchestrator")
    ]
    
    results = {}
    
    for module_name, class_name in components:
        try:
            module = __import__(module_name)
            class_obj = getattr(module, class_name)
            results[module_name] = {"status": "✅ Success", "class": class_name}
            print(f"✅ {module_name} - {class_name} imported successfully")
        except ImportError as e:
            results[module_name] = {"status": "❌ Import Error", "error": str(e)}
            print(f"❌ {module_name} - Import failed: {e}")
        except AttributeError as e:
            results[module_name] = {"status": "❌ Class Not Found", "error": str(e)}
            print(f"❌ {module_name} - Class {class_name} not found: {e}")
        except Exception as e:
            results[module_name] = {"status": "❌ Unexpected Error", "error": str(e)}
            print(f"❌ {module_name} - Unexpected error: {e}")
    
    return results

def test_initialization():
    """Test initializing system components"""
    print("\n🔧 Testing System Component Initialization")
    print("=" * 50)
    
    project_root = os.getcwd()
    results = {}
    
    # Test Android Track Specialized Orchestrator
    try:
        from android_track_specialized_orchestrator import AndroidTrackSpecializedOrchestrator
        orchestrator = AndroidTrackSpecializedOrchestrator(project_root)
        results["android_orchestrator"] = {"status": "✅ Success", "type": type(orchestrator).__name__}
        print(f"✅ Android Track Orchestrator initialized: {type(orchestrator).__name__}")
    except Exception as e:
        results["android_orchestrator"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Android Track Orchestrator initialization failed: {e}")
    
    # Test Comprehensive Testing Framework
    try:
        from comprehensive_android_testing_framework import ComprehensiveAndroidTestingFramework
        framework = ComprehensiveAndroidTestingFramework(project_root)
        results["testing_framework"] = {"status": "✅ Success", "type": type(framework).__name__}
        print(f"✅ Testing Framework initialized: {type(framework).__name__}")
    except Exception as e:
        results["testing_framework"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Testing Framework initialization failed: {e}")
    
    # Test Vivo Phone Testing Environment
    try:
        from vivo_phone_testing_setup import VivoPhoneTestingEnvironment
        vivo_env = VivoPhoneTestingEnvironment(project_root)
        results["vivo_environment"] = {"status": "✅ Success", "type": type(vivo_env).__name__}
        print(f"✅ Vivo Environment initialized: {type(vivo_env).__name__}")
    except Exception as e:
        results["vivo_environment"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Vivo Environment initialization failed: {e}")
    
    # Test Iterative Design Matching System
    try:
        from iterative_design_matching_system import IterativeDesignMatchingSystem
        design_system = IterativeDesignMatchingSystem(project_root)
        results["design_system"] = {"status": "✅ Success", "type": type(design_system).__name__}
        print(f"✅ Design Matching System initialized: {type(design_system).__name__}")
    except Exception as e:
        results["design_system"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Design Matching System initialization failed: {e}")
    
    # Test Quality-First Orchestrator
    try:
        from android_quality_first_orchestrator import AndroidQualityFirstOrchestrator
        quality_orchestrator = AndroidQualityFirstOrchestrator(project_root)
        results["quality_orchestrator"] = {"status": "✅ Success", "type": type(quality_orchestrator).__name__}
        print(f"✅ Quality-First Orchestrator initialized: {type(quality_orchestrator).__name__}")
    except Exception as e:
        results["quality_orchestrator"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Quality-First Orchestrator initialization failed: {e}")
    
    return results

def test_basic_functionality():
    """Test basic functionality of components"""
    print("\n⚙️ Testing Basic Functionality")
    print("=" * 50)
    
    project_root = os.getcwd()
    results = {}
    
    # Test Android tasks retrieval
    try:
        from android_track_specialized_orchestrator import AndroidTrackSpecializedOrchestrator
        orchestrator = AndroidTrackSpecializedOrchestrator(project_root)
        android_tasks = orchestrator.get_android_tasks()
        results["android_tasks"] = {
            "status": "✅ Success", 
            "task_count": len(android_tasks),
            "tasks_found": len(android_tasks) > 0
        }
        print(f"✅ Android tasks retrieved: {len(android_tasks)} tasks found")
    except Exception as e:
        results["android_tasks"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Android tasks retrieval failed: {e}")
    
    # Test testing configuration
    try:
        from comprehensive_android_testing_framework import ComprehensiveAndroidTestingFramework
        framework = ComprehensiveAndroidTestingFramework(project_root)
        config = framework.config
        results["testing_config"] = {
            "status": "✅ Success",
            "figma_colors": len(config.figma_colors),
            "quality_thresholds": len(config.quality_thresholds)
        }
        print(f"✅ Testing configuration loaded: {len(config.figma_colors)} colors, {len(config.quality_thresholds)} thresholds")
    except Exception as e:
        results["testing_config"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Testing configuration failed: {e}")
    
    # Test Vivo configuration
    try:
        from vivo_phone_testing_setup import VivoPhoneTestingEnvironment
        vivo_env = VivoPhoneTestingEnvironment(project_root)
        config = vivo_env.testing_config
        results["vivo_config"] = {
            "status": "✅ Success",
            "device_specs": len(config["device_specs"]),
            "testing_scenarios": len(config["testing_scenarios"])
        }
        print(f"✅ Vivo configuration loaded: {len(config['device_specs'])} specs, {len(config['testing_scenarios'])} scenarios")
    except Exception as e:
        results["vivo_config"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Vivo configuration failed: {e}")
    
    # Test design matching configuration
    try:
        from iterative_design_matching_system import IterativeDesignMatchingSystem
        design_system = IterativeDesignMatchingSystem(project_root)
        config = design_system.config
        results["design_config"] = {
            "status": "✅ Success",
            "target_confidence": config.target_confidence,
            "max_iterations": config.max_iterations,
            "quality_thresholds": len(config.quality_thresholds)
        }
        print(f"✅ Design matching configuration loaded: {config.target_confidence}% target, {config.max_iterations} max iterations")
    except Exception as e:
        results["design_config"] = {"status": "❌ Failed", "error": str(e)}
        print(f"❌ Design matching configuration failed: {e}")
    
    return results

def generate_test_report(import_results, init_results, functionality_results):
    """Generate comprehensive test report"""
    print("\n📊 Test Report Summary")
    print("=" * 50)
    
    total_tests = len(import_results) + len(init_results) + len(functionality_results)
    successful_tests = 0
    
    # Count successful tests
    for results in [import_results, init_results, functionality_results]:
        for test_name, result in results.items():
            if result["status"].startswith("✅"):
                successful_tests += 1
    
    success_rate = (successful_tests / total_tests) * 100 if total_tests > 0 else 0
    
    print(f"📈 Overall Success Rate: {success_rate:.1f}% ({successful_tests}/{total_tests})")
    print()
    
    # Import results
    print("📦 Import Tests:")
    for test_name, result in import_results.items():
        print(f"  {result['status']} {test_name}")
    
    print("\n🔧 Initialization Tests:")
    for test_name, result in init_results.items():
        print(f"  {result['status']} {test_name}")
    
    print("\n⚙️ Functionality Tests:")
    for test_name, result in functionality_results.items():
        print(f"  {result['status']} {test_name}")
    
    # Overall assessment
    print(f"\n🎯 System Status: {'✅ READY' if success_rate >= 80 else '⚠️ NEEDS ATTENTION' if success_rate >= 60 else '❌ NOT READY'}")
    
    if success_rate >= 80:
        print("🎉 System is ready for production use!")
    elif success_rate >= 60:
        print("⚠️ System has minor issues but is mostly functional")
    else:
        print("❌ System has significant issues that need to be addressed")
    
    return {
        "timestamp": datetime.now().isoformat(),
        "total_tests": total_tests,
        "successful_tests": successful_tests,
        "success_rate": success_rate,
        "import_results": import_results,
        "initialization_results": init_results,
        "functionality_results": functionality_results,
        "system_ready": success_rate >= 80
    }

def main():
    """Main test function"""
    print("🧪 Android Quality-First System - Component Test")
    print("=" * 60)
    print(f"📅 Test Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"📁 Project Root: {os.getcwd()}")
    print()
    
    # Run all tests
    import_results = test_imports()
    init_results = test_initialization()
    functionality_results = test_basic_functionality()
    
    # Generate report
    test_report = generate_test_report(import_results, init_results, functionality_results)
    
    # Save test results
    import json
    report_path = os.path.join("testing", "system_component_test_results.json")
    os.makedirs("testing", exist_ok=True)
    
    with open(report_path, 'w') as f:
        json.dump(test_report, f, indent=2)
    
    print(f"\n📄 Test results saved to: {report_path}")
    
    return test_report

if __name__ == "__main__":
    main()
