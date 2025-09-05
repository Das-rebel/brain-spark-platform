#!/usr/bin/env python3
"""
🚀 Android Quality-First System Deployment Script
================================================

This script deploys and initializes the complete Android Quality-First System
with all components and configurations ready for production use.
"""

import os
import sys
import json
import subprocess
from datetime import datetime

def create_directories():
    """Create necessary directories for the system"""
    print("📂 Creating system directories...")
    
    directories = [
        "testing/screenshots",
        "testing/results", 
        "testing/reports",
        "testing/vivo_screenshots",
        "testing/vivo_results",
        "testing/figma_compliance",
        "testing/performance",
        "testing/design_matching"
    ]
    
    created_dirs = []
    for directory in directories:
        try:
            os.makedirs(directory, exist_ok=True)
            created_dirs.append(directory)
            print(f"✅ Created: {directory}")
        except Exception as e:
            print(f"❌ Failed to create {directory}: {e}")
    
    return created_dirs

def create_system_config():
    """Create system configuration file"""
    print("\n⚙️ Creating system configuration...")
    
    config = {
        "system_info": {
            "name": "Android Quality-First System",
            "version": "1.0.0",
            "deployment_date": datetime.now().isoformat(),
            "project_root": os.getcwd()
        },
        "quality_thresholds": {
            "figma_compliance": 95.0,
            "performance": 85.0,
            "vivo_compatibility": 90.0,
            "overall_confidence": 92.0
        },
        "figma_specifications": {
            "colors": {
                "primary_pink": "#e91e63",
                "secondary_pink": "#f8c8d4",
                "navy_dark": "#2c3e50",
                "sage_green": "#7c9885",
                "actionable_green": "#059669"
            },
            "typography": {
                "primary_font": "Inter",
                "secondary_font": "Roboto",
                "font_sizes": [12, 14, 16, 18, 20, 24, 32, 48],
                "font_weights": [400, 500, 600, 700]
            },
            "spacing": {
                "grid_size": 16,
                "margins": [8, 16, 24, 32, 48],
                "padding": [4, 8, 12, 16, 20, 24]
            }
        },
        "vivo_device_specs": {
            "screen_resolution": "1080x2400",
            "density": "440dpi",
            "android_version": "13",
            "ram": "8GB"
        },
        "testing_config": {
            "max_iterations": 10,
            "target_confidence": 95.0,
            "screenshot_format": "png",
            "quality_threshold": 100
        }
    }
    
    config_path = "testing/system_config.json"
    try:
        with open(config_path, 'w') as f:
            json.dump(config, f, indent=2)
        print(f"✅ System configuration created: {config_path}")
        return config_path
    except Exception as e:
        print(f"❌ Failed to create system config: {e}")
        return None

def create_deployment_script():
    """Create deployment script for easy system startup"""
    print("\n📜 Creating deployment script...")
    
    script_content = """#!/bin/bash
# Android Quality-First System Deployment Script

echo "🎯 Android Quality-First System - Deployment"
echo "=============================================="

# Check Python version
python3 --version

# Install dependencies if needed
echo "📦 Installing dependencies..."
pip3 install opencv-python pillow numpy requests

# Run basic system test
echo "🧪 Running system validation..."
python3 test_system_basic.py

# Start the quality-first orchestrator
echo "🚀 Starting Android Quality-First System..."
python3 android_quality_first_orchestrator.py

echo "✅ System deployment completed!"
"""
    
    script_path = "deploy_system.sh"
    try:
        with open(script_path, 'w') as f:
            f.write(script_content)
        
        # Make script executable
        os.chmod(script_path, 0o755)
        print(f"✅ Deployment script created: {script_path}")
        return script_path
    except Exception as e:
        print(f"❌ Failed to create deployment script: {e}")
        return None

def create_quick_start_guide():
    """Create quick start guide"""
    print("\n📖 Creating quick start guide...")
    
    guide_content = """# 🚀 Android Quality-First System - Quick Start

## Prerequisites
- Python 3.8+
- Android SDK
- ADB (Android Debug Bridge)
- Vivo device with USB debugging enabled

## Installation
```bash
# Install dependencies
pip3 install opencv-python pillow numpy requests

# Run system validation
python3 test_system_basic.py

# Deploy system
./deploy_system.sh
```

## Quick Commands

### Run Complete System
```bash
python3 android_quality_first_orchestrator.py
```

### Run Individual Components
```bash
# Android task execution
python3 android_track_specialized_orchestrator.py

# Comprehensive testing
python3 comprehensive_android_testing_framework.py

# Vivo phone testing
python3 vivo_phone_testing_setup.py

# Iterative design matching
python3 iterative_design_matching_system.py
```

### System Validation
```bash
# Basic system test
python3 test_system_basic.py

# Component test (requires dependencies)
python3 test_system_components.py
```

## Quality Standards
- **Figma Compliance:** 95%+
- **Performance:** 85%+
- **Vivo Compatibility:** 90%+
- **Overall Confidence:** 92%+

## Output Files
- `testing/quality_first_execution_results.json`
- `testing/quality_first_execution_report.md`
- `testing/comprehensive_android_test_results.json`
- `testing/iterative_design_matching_results.json`
- `testing/vivo_test_results.json`

## Support
See `ANDROID_QUALITY_FIRST_SYSTEM_GUIDE.md` for detailed documentation.
"""
    
    guide_path = "QUICK_START.md"
    try:
        with open(guide_path, 'w') as f:
            f.write(guide_content)
        print(f"✅ Quick start guide created: {guide_path}")
        return guide_path
    except Exception as e:
        print(f"❌ Failed to create quick start guide: {e}")
        return None

def validate_deployment():
    """Validate the deployment"""
    print("\n🔍 Validating deployment...")
    
    validation_results = {
        "directories_created": 0,
        "config_created": False,
        "script_created": False,
        "guide_created": False,
        "system_ready": False
    }
    
    # Check directories
    required_dirs = [
        "testing/screenshots",
        "testing/results",
        "testing/reports"
    ]
    
    for directory in required_dirs:
        if os.path.exists(directory):
            validation_results["directories_created"] += 1
    
    # Check files
    if os.path.exists("testing/system_config.json"):
        validation_results["config_created"] = True
    
    if os.path.exists("deploy_system.sh"):
        validation_results["script_created"] = True
    
    if os.path.exists("QUICK_START.md"):
        validation_results["guide_created"] = True
    
    # Overall validation
    validation_results["system_ready"] = (
        validation_results["directories_created"] >= 3 and
        validation_results["config_created"] and
        validation_results["script_created"] and
        validation_results["guide_created"]
    )
    
    return validation_results

def main():
    """Main deployment function"""
    print("🚀 Android Quality-First System Deployment")
    print("=" * 50)
    print(f"📅 Deployment Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"📁 Project Root: {os.getcwd()}")
    print()
    
    # Create directories
    created_dirs = create_directories()
    
    # Create configuration
    config_path = create_system_config()
    
    # Create deployment script
    script_path = create_deployment_script()
    
    # Create quick start guide
    guide_path = create_quick_start_guide()
    
    # Validate deployment
    validation = validate_deployment()
    
    # Generate deployment report
    print("\n📊 Deployment Report")
    print("=" * 30)
    print(f"📂 Directories created: {validation['directories_created']}/3")
    print(f"⚙️ Configuration: {'✅' if validation['config_created'] else '❌'}")
    print(f"📜 Deployment script: {'✅' if validation['script_created'] else '❌'}")
    print(f"📖 Quick start guide: {'✅' if validation['guide_created'] else '❌'}")
    print(f"🎯 System ready: {'✅' if validation['system_ready'] else '❌'}")
    
    if validation["system_ready"]:
        print("\n🎉 Deployment completed successfully!")
        print("\n🚀 Next steps:")
        print("1. Install dependencies: pip3 install opencv-python pillow numpy requests")
        print("2. Connect Vivo device and enable USB debugging")
        print("3. Run system: ./deploy_system.sh")
        print("4. Or run directly: python3 android_quality_first_orchestrator.py")
    else:
        print("\n⚠️ Deployment completed with issues")
        print("Please check the errors above and retry")
    
    # Save deployment results
    deployment_results = {
        "timestamp": datetime.now().isoformat(),
        "project_root": os.getcwd(),
        "created_directories": created_dirs,
        "config_path": config_path,
        "script_path": script_path,
        "guide_path": guide_path,
        "validation": validation,
        "deployment_successful": validation["system_ready"]
    }
    
    results_path = "testing/deployment_results.json"
    with open(results_path, 'w') as f:
        json.dump(deployment_results, f, indent=2)
    
    print(f"\n📄 Deployment results saved to: {results_path}")
    
    return deployment_results

if __name__ == "__main__":
    main()
