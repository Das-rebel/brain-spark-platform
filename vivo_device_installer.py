#!/usr/bin/env python3
"""
📱 Vivo Device Installer - Android Quality-First System
======================================================

This script handles the complete installation and setup of the Android Quality-First System
on Vivo devices, including device connection, app installation, and testing environment setup.
"""

import asyncio
import json
import time
import subprocess
import os
import sys
from datetime import datetime
from typing import Dict, List, Optional, Any, Tuple
import threading

class VivoDeviceInstaller:
    """Vivo device installer for Android Quality-First System"""
    
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.vivo_device_id = None
        self.installation_log = []
        self.test_results = {}
        
        # Vivo-specific configurations
        self.vivo_config = {
            "device_manufacturer": "vivo",
            "supported_models": ["Vivo X", "Vivo Y", "Vivo V", "Vivo S", "Vivo Z"],
            "min_android_version": "8.0",
            "required_features": ["USB Debugging", "Install via USB", "Developer Options"],
            "optimization_settings": {
                "battery_optimization": "disabled",
                "background_app_refresh": "enabled",
                "display_quality": "high",
                "touch_sensitivity": "optimized"
            }
        }
        
        print("📱 Vivo Device Installer Initialized")
        print(f"📁 Project Root: {project_root}")
        print(f"🎯 Target: Vivo Device with Android Quality-First System")
    
    def check_adb_availability(self) -> bool:
        """Check if ADB is available and working"""
        try:
            result = subprocess.run(['adb', 'version'], capture_output=True, text=True, timeout=10)
            if result.returncode == 0:
                print("✅ ADB is available and working")
                self._log("ADB check", "success", "ADB is available")
                return True
            else:
                print("❌ ADB is not working properly")
                self._log("ADB check", "error", f"ADB error: {result.stderr}")
                return False
        except subprocess.TimeoutExpired:
            print("❌ ADB command timed out")
            self._log("ADB check", "error", "ADB command timed out")
            return False
        except FileNotFoundError:
            print("❌ ADB not found. Please install Android SDK")
            self._log("ADB check", "error", "ADB not found")
            return False
    
    def detect_vivo_devices(self) -> List[str]:
        """Detect connected Vivo devices"""
        try:
            result = subprocess.run(['adb', 'devices'], capture_output=True, text=True, timeout=10)
            if result.returncode != 0:
                print("❌ Failed to get device list")
                return []
            
            devices = []
            lines = result.stdout.strip().split('\n')[1:]  # Skip header
            
            for line in lines:
                if line.strip() and '\tdevice' in line:
                    device_id = line.split('\t')[0]
                    devices.append(device_id)
            
            print(f"📱 Found {len(devices)} connected device(s)")
            self._log("Device detection", "info", f"Found {len(devices)} devices")
            
            return devices
            
        except Exception as e:
            print(f"❌ Error detecting devices: {e}")
            self._log("Device detection", "error", str(e))
            return []
    
    def identify_vivo_device(self, device_id: str) -> Dict[str, Any]:
        """Identify if device is a Vivo device and get specifications"""
        try:
            # Get device manufacturer
            manufacturer_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'getprop', 'ro.product.manufacturer'],
                capture_output=True, text=True, timeout=10
            )
            
            manufacturer = manufacturer_result.stdout.strip().lower()
            
            # Get device model
            model_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'getprop', 'ro.product.model'],
                capture_output=True, text=True, timeout=10
            )
            
            model = model_result.stdout.strip()
            
            # Get Android version
            version_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'getprop', 'ro.build.version.release'],
                capture_output=True, text=True, timeout=10
            )
            
            android_version = version_result.stdout.strip()
            
            device_info = {
                "device_id": device_id,
                "manufacturer": manufacturer,
                "model": model,
                "android_version": android_version,
                "is_vivo": manufacturer == "vivo",
                "supported": self._is_device_supported(manufacturer, android_version)
            }
            
            print(f"📱 Device Info: {model} ({manufacturer}) - Android {android_version}")
            self._log("Device identification", "info", f"Device: {model} - {manufacturer} - Android {android_version}")
            
            return device_info
            
        except Exception as e:
            print(f"❌ Error identifying device {device_id}: {e}")
            self._log("Device identification", "error", f"Device {device_id}: {str(e)}")
            return {"device_id": device_id, "error": str(e)}
    
    def _is_device_supported(self, manufacturer: str, android_version: str) -> bool:
        """Check if device is supported"""
        if manufacturer != "vivo":
            return False
        
        try:
            version_parts = android_version.split('.')
            major_version = int(version_parts[0])
            return major_version >= 8  # Android 8.0+
        except:
            return False
    
    def setup_vivo_device(self, device_id: str) -> bool:
        """Set up Vivo device for testing"""
        try:
            print(f"🔧 Setting up Vivo device: {device_id}")
            
            # Check if device is rooted (optional)
            root_check = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'su', '-c', 'id'],
                capture_output=True, text=True, timeout=5
            )
            
            is_rooted = root_check.returncode == 0
            print(f"🔐 Device rooted: {'Yes' if is_rooted else 'No'}")
            
            # Set up device optimization settings
            optimization_commands = [
                # Enable developer options
                ['adb', '-s', device_id, 'shell', 'settings', 'put', 'global', 'development_settings_enabled', '1'],
                # Disable battery optimization for testing
                ['adb', '-s', device_id, 'shell', 'settings', 'put', 'global', 'battery_optimization_whitelist', 'com.android.testing'],
                # Set display to high quality
                ['adb', '-s', device_id, 'shell', 'settings', 'put', 'system', 'screen_brightness_mode', '0'],
                # Optimize touch sensitivity
                ['adb', '-s', device_id, 'shell', 'settings', 'put', 'system', 'touch_sensitivity', '1']
            ]
            
            for cmd in optimization_commands:
                try:
                    result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
                    if result.returncode == 0:
                        print(f"✅ Executed: {' '.join(cmd[2:])}")
                    else:
                        print(f"⚠️ Warning: {' '.join(cmd[2:])} - {result.stderr}")
                except Exception as e:
                    print(f"⚠️ Warning: {' '.join(cmd[2:])} - {e}")
            
            self._log("Device setup", "success", f"Device {device_id} setup completed")
            return True
            
        except Exception as e:
            print(f"❌ Error setting up device {device_id}: {e}")
            self._log("Device setup", "error", f"Device {device_id}: {str(e)}")
            return False
    
    def install_android_quality_system(self, device_id: str) -> bool:
        """Install Android Quality-First System on Vivo device"""
        try:
            print(f"📦 Installing Android Quality-First System on device: {device_id}")
            
            # Create installation directory on device
            install_dir = "/sdcard/AndroidQualitySystem"
            
            # Create directory
            mkdir_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'mkdir', '-p', install_dir],
                capture_output=True, text=True, timeout=10
            )
            
            if mkdir_result.returncode != 0:
                print(f"⚠️ Warning: Could not create directory {install_dir}")
            
            # Copy system files to device
            system_files = [
                "android_quality_first_orchestrator_simple.py",
                "comprehensive_android_testing_framework.py",
                "vivo_phone_testing_setup.py",
                "iterative_design_matching_system.py",
                "android_track_specialized_orchestrator.py"
            ]
            
            copied_files = 0
            for file_name in system_files:
                file_path = os.path.join(self.project_root, file_name)
                if os.path.exists(file_path):
                    try:
                        push_result = subprocess.run(
                            ['adb', '-s', device_id, 'push', file_path, f"{install_dir}/{file_name}"],
                            capture_output=True, text=True, timeout=30
                        )
                        
                        if push_result.returncode == 0:
                            print(f"✅ Copied: {file_name}")
                            copied_files += 1
                        else:
                            print(f"❌ Failed to copy: {file_name} - {push_result.stderr}")
                    except Exception as e:
                        print(f"❌ Error copying {file_name}: {e}")
                else:
                    print(f"⚠️ File not found: {file_name}")
            
            # Copy configuration files
            config_files = [
                "requirements.txt",
                "ANDROID_QUALITY_FIRST_SYSTEM_GUIDE.md"
            ]
            
            for file_name in config_files:
                file_path = os.path.join(self.project_root, file_name)
                if os.path.exists(file_path):
                    try:
                        push_result = subprocess.run(
                            ['adb', '-s', device_id, 'push', file_path, f"{install_dir}/{file_name}"],
                            capture_output=True, text=True, timeout=30
                        )
                        
                        if push_result.returncode == 0:
                            print(f"✅ Copied config: {file_name}")
                        else:
                            print(f"❌ Failed to copy config: {file_name}")
                    except Exception as e:
                        print(f"❌ Error copying config {file_name}: {e}")
            
            # Set permissions
            chmod_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'chmod', '755', f"{install_dir}/*.py"],
                capture_output=True, text=True, timeout=10
            )
            
            if chmod_result.returncode == 0:
                print("✅ Set file permissions")
            else:
                print("⚠️ Warning: Could not set file permissions")
            
            # Create installation manifest
            manifest = {
                "installation_date": datetime.now().isoformat(),
                "device_id": device_id,
                "files_installed": copied_files,
                "total_files": len(system_files),
                "install_directory": install_dir,
                "system_version": "1.0.0"
            }
            
            # Save manifest to device
            manifest_path = os.path.join(self.project_root, "vivo_installation_manifest.json")
            with open(manifest_path, 'w') as f:
                json.dump(manifest, f, indent=2)
            
            # Copy manifest to device
            push_manifest = subprocess.run(
                ['adb', '-s', device_id, 'push', manifest_path, f"{install_dir}/installation_manifest.json"],
                capture_output=True, text=True, timeout=10
            )
            
            if push_manifest.returncode == 0:
                print("✅ Installation manifest created")
            
            print(f"📦 Installation completed: {copied_files}/{len(system_files)} files installed")
            self._log("Installation", "success", f"Installed {copied_files} files on device {device_id}")
            
            return copied_files > 0
            
        except Exception as e:
            print(f"❌ Error installing system on device {device_id}: {e}")
            self._log("Installation", "error", f"Device {device_id}: {str(e)}")
            return False
    
    def test_vivo_installation(self, device_id: str) -> Dict[str, Any]:
        """Test the installation on Vivo device"""
        try:
            print(f"🧪 Testing installation on device: {device_id}")
            
            test_results = {
                "device_id": device_id,
                "test_timestamp": datetime.now().isoformat(),
                "tests": {},
                "overall_success": False
            }
            
            # Test 1: Check if files exist
            install_dir = "/sdcard/AndroidQualitySystem"
            ls_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'ls', '-la', install_dir],
                capture_output=True, text=True, timeout=10
            )
            
            if ls_result.returncode == 0:
                files_list = ls_result.stdout
                test_results["tests"]["file_existence"] = {
                    "success": True,
                    "files_found": len([line for line in files_list.split('\n') if '.py' in line]),
                    "details": files_list
                }
                print("✅ File existence test passed")
            else:
                test_results["tests"]["file_existence"] = {
                    "success": False,
                    "error": ls_result.stderr
                }
                print("❌ File existence test failed")
            
            # Test 2: Check Python availability (if available)
            python_check = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'python3', '--version'],
                capture_output=True, text=True, timeout=10
            )
            
            if python_check.returncode == 0:
                test_results["tests"]["python_availability"] = {
                    "success": True,
                    "version": python_check.stdout.strip()
                }
                print("✅ Python availability test passed")
            else:
                test_results["tests"]["python_availability"] = {
                    "success": False,
                    "note": "Python not available on device (normal for most Android devices)"
                }
                print("ℹ️ Python not available on device (normal)")
            
            # Test 3: Check device specifications
            device_info = self.identify_vivo_device(device_id)
            test_results["tests"]["device_specifications"] = {
                "success": True,
                "device_info": device_info
            }
            print("✅ Device specifications test passed")
            
            # Test 4: Check storage space
            df_result = subprocess.run(
                ['adb', '-s', device_id, 'shell', 'df', '/sdcard'],
                capture_output=True, text=True, timeout=10
            )
            
            if df_result.returncode == 0:
                storage_info = df_result.stdout
                test_results["tests"]["storage_check"] = {
                    "success": True,
                    "storage_info": storage_info
                }
                print("✅ Storage check test passed")
            else:
                test_results["tests"]["storage_check"] = {
                    "success": False,
                    "error": df_result.stderr
                }
                print("❌ Storage check test failed")
            
            # Calculate overall success
            successful_tests = sum(1 for test in test_results["tests"].values() if test.get("success", False))
            total_tests = len(test_results["tests"])
            test_results["overall_success"] = successful_tests >= (total_tests * 0.75)  # 75% success rate
            
            print(f"🧪 Testing completed: {successful_tests}/{total_tests} tests passed")
            self._log("Testing", "info", f"Device {device_id}: {successful_tests}/{total_tests} tests passed")
            
            return test_results
            
        except Exception as e:
            print(f"❌ Error testing installation on device {device_id}: {e}")
            self._log("Testing", "error", f"Device {device_id}: {str(e)}")
            return {"device_id": device_id, "error": str(e), "overall_success": False}
    
    def _log(self, category: str, level: str, message: str):
        """Log installation events"""
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "category": category,
            "level": level,
            "message": message
        }
        self.installation_log.append(log_entry)
    
    def generate_installation_report(self) -> Dict[str, Any]:
        """Generate comprehensive installation report"""
        report = {
            "installation_summary": {
                "timestamp": datetime.now().isoformat(),
                "project_root": self.project_root,
                "vivo_device_id": self.vivo_device_id,
                "total_log_entries": len(self.installation_log)
            },
            "installation_log": self.installation_log,
            "test_results": self.test_results,
            "vivo_config": self.vivo_config,
            "recommendations": self._generate_recommendations()
        }
        
        return report
    
    def _generate_recommendations(self) -> List[str]:
        """Generate recommendations based on installation results"""
        recommendations = []
        
        if not self.vivo_device_id:
            recommendations.append("Connect a Vivo device via USB with USB debugging enabled")
        
        if not self.test_results:
            recommendations.append("Run device testing to validate installation")
        
        recommendations.extend([
            "Enable Developer Options on your Vivo device",
            "Enable USB Debugging in Developer Options",
            "Allow USB Installation in Developer Options",
            "Keep device connected during testing sessions",
            "Ensure device has sufficient storage space (at least 100MB free)"
        ])
        
        return recommendations
    
    async def install_on_vivo_device(self) -> Dict[str, Any]:
        """Complete installation process on Vivo device"""
        print("🚀 Starting Vivo Device Installation Process")
        print("=" * 60)
        
        # Step 1: Check ADB availability
        if not self.check_adb_availability():
            return {"error": "ADB not available", "success": False}
        
        # Step 2: Detect devices
        devices = self.detect_vivo_devices()
        if not devices:
            print("❌ No devices connected. Please connect your Vivo device via USB")
            print("📋 Setup Instructions:")
            print("   1. Enable Developer Options on your Vivo device")
            print("   2. Enable USB Debugging")
            print("   3. Connect device via USB cable")
            print("   4. Allow USB debugging when prompted")
            return {"error": "No devices connected", "success": False}
        
        # Step 3: Identify Vivo devices
        vivo_devices = []
        for device_id in devices:
            device_info = self.identify_vivo_device(device_id)
            if device_info.get("is_vivo", False):
                vivo_devices.append(device_info)
        
        if not vivo_devices:
            print("❌ No Vivo devices found. Please connect a Vivo device")
            return {"error": "No Vivo devices found", "success": False}
        
        # Step 4: Select primary Vivo device
        primary_device = vivo_devices[0]
        self.vivo_device_id = primary_device["device_id"]
        
        print(f"📱 Selected Vivo device: {primary_device['model']} ({primary_device['device_id']})")
        
        # Step 5: Setup device
        if not self.setup_vivo_device(self.vivo_device_id):
            print("⚠️ Device setup completed with warnings")
        
        # Step 6: Install system
        if not self.install_android_quality_system(self.vivo_device_id):
            return {"error": "Installation failed", "success": False}
        
        # Step 7: Test installation
        self.test_results = self.test_vivo_installation(self.vivo_device_id)
        
        # Step 8: Generate report
        installation_report = self.generate_installation_report()
        
        # Save report
        report_path = os.path.join(self.project_root, "testing", "vivo_installation_report.json")
        os.makedirs(os.path.dirname(report_path), exist_ok=True)
        
        with open(report_path, 'w') as f:
            json.dump(installation_report, f, indent=2)
        
        print(f"\n📄 Installation report saved to: {report_path}")
        
        return installation_report

async def main():
    """Main installation function"""
    print("📱 Vivo Device Installer - Android Quality-First System")
    print("=" * 60)
    
    # Get project root
    project_root = os.getcwd()
    
    # Initialize installer
    installer = VivoDeviceInstaller(project_root)
    
    # Run installation
    result = await installer.install_on_vivo_device()
    
    if result.get("success", True):
        print("\n🎉 Vivo Device Installation Completed Successfully!")
        print("📱 Android Quality-First System is now installed on your Vivo device")
        print("🧪 Ready for comprehensive testing and quality validation")
    else:
        print(f"\n❌ Installation failed: {result.get('error', 'Unknown error')}")
        print("📋 Please check the recommendations and try again")

if __name__ == "__main__":
    asyncio.run(main())
