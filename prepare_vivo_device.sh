#!/bin/bash

# 📱 Vivo Device Preparation Script
# =================================
# This script helps prepare your Vivo device for Android Quality-First System installation

echo "📱 VIVO DEVICE PREPARATION SCRIPT"
echo "=================================="
echo "📅 Date: $(date)"
echo "📁 Project Root: $(pwd)"
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check ADB availability
echo "🔍 Checking ADB availability..."
if command_exists adb; then
    echo "✅ ADB is available: $(which adb)"
    adb version | head -1
else
    echo "❌ ADB not found. Please install Android SDK"
    echo "📋 Installation instructions:"
    echo "   - macOS: brew install android-platform-tools"
    echo "   - Ubuntu: sudo apt install android-tools-adb"
    echo "   - Windows: Download Android SDK Platform Tools"
    exit 1
fi

echo ""

# Check for connected devices
echo "📱 Checking for connected devices..."
adb devices

echo ""

# Provide setup instructions
echo "📋 VIVO DEVICE SETUP INSTRUCTIONS"
echo "=================================="
echo ""
echo "🔧 Step 1: Enable Developer Options"
echo "   1. Go to Settings → About Phone"
echo "   2. Tap 'Build Number' 7 times rapidly"
echo "   3. You'll see 'You are now a developer!'"
echo ""
echo "🔧 Step 2: Configure Developer Options"
echo "   1. Go to Settings → Developer Options"
echo "   2. Enable 'USB Debugging'"
echo "   3. Enable 'Install via USB'"
echo "   4. Enable 'USB Debugging (Security Settings)'"
echo ""
echo "🔧 Step 3: Connect Device"
echo "   1. Connect Vivo device via USB cable"
echo "   2. Select 'File Transfer' mode when prompted"
echo "   3. Allow USB debugging when prompted"
echo "   4. Check 'Always allow from this computer'"
echo ""
echo "🔧 Step 4: Verify Connection"
echo "   Run: adb devices"
echo "   You should see your device listed"
echo ""

# Wait for user to connect device
echo "⏳ Waiting for Vivo device connection..."
echo "   Please connect your Vivo device and enable USB debugging"
echo "   Press Enter when ready, or Ctrl+C to cancel"
read -r

# Check for devices again
echo ""
echo "📱 Checking for connected devices..."
DEVICES=$(adb devices | grep -v "List of devices" | grep -v "^$" | wc -l)

if [ "$DEVICES" -eq 0 ]; then
    echo "❌ No devices connected"
    echo "📋 Troubleshooting:"
    echo "   1. Check USB cable connection"
    echo "   2. Ensure USB debugging is enabled"
    echo "   3. Try different USB port"
    echo "   4. Restart ADB: adb kill-server && adb start-server"
    exit 1
fi

echo "✅ Found $DEVICES device(s) connected"

# Get device information
echo ""
echo "📱 Device Information:"
adb devices | grep -v "List of devices" | grep -v "^$" | while read -r line; do
    DEVICE_ID=$(echo "$line" | awk '{print $1}')
    if [ -n "$DEVICE_ID" ]; then
        echo "   Device ID: $DEVICE_ID"
        
        # Get manufacturer
        MANUFACTURER=$(adb -s "$DEVICE_ID" shell getprop ro.product.manufacturer 2>/dev/null)
        echo "   Manufacturer: $MANUFACTURER"
        
        # Get model
        MODEL=$(adb -s "$DEVICE_ID" shell getprop ro.product.model 2>/dev/null)
        echo "   Model: $MODEL"
        
        # Get Android version
        VERSION=$(adb -s "$DEVICE_ID" shell getprop ro.build.version.release 2>/dev/null)
        echo "   Android Version: $VERSION"
        
        # Check if it's a Vivo device
        if [ "$MANUFACTURER" = "vivo" ]; then
            echo "   ✅ Vivo device detected!"
        else
            echo "   ⚠️ Not a Vivo device (Manufacturer: $MANUFACTURER)"
        fi
        
        echo ""
    fi
done

# Check if any Vivo devices are connected
VIVO_DEVICES=$(adb devices | grep -v "List of devices" | grep -v "^$" | while read -r line; do
    DEVICE_ID=$(echo "$line" | awk '{print $1}')
    if [ -n "$DEVICE_ID" ]; then
        MANUFACTURER=$(adb -s "$DEVICE_ID" shell getprop ro.product.manufacturer 2>/dev/null)
        if [ "$MANUFACTURER" = "vivo" ]; then
            echo "$DEVICE_ID"
        fi
    fi
done | wc -l)

if [ "$VIVO_DEVICES" -eq 0 ]; then
    echo "❌ No Vivo devices found"
    echo "📋 Please connect a Vivo device and try again"
    exit 1
fi

echo "✅ Vivo device(s) ready for installation!"
echo ""

# Ask if user wants to proceed with installation
echo "🚀 Ready to install Android Quality-First System?"
echo "   This will copy system files to your Vivo device"
echo "   Press Enter to continue, or Ctrl+C to cancel"
read -r

# Run the installer
echo ""
echo "📦 Starting Android Quality-First System installation..."
echo "========================================================"

if command_exists python3; then
    python3 vivo_device_installer.py
else
    echo "❌ Python3 not found. Please install Python 3"
    echo "📋 Installation instructions:"
    echo "   - macOS: brew install python3"
    echo "   - Ubuntu: sudo apt install python3"
    echo "   - Windows: Download from python.org"
    exit 1
fi

echo ""
echo "🎉 Vivo device preparation complete!"
echo "📱 Android Quality-First System is now installed on your Vivo device"
echo "🧪 Ready for comprehensive testing and quality validation"
echo ""
echo "🎯 Next steps:"
echo "   1. Run: python3 android_quality_first_orchestrator_simple.py"
echo "   2. Review quality reports in testing/ directory"
echo "   3. Continue iterative refinement until quality standards are met"
echo ""
echo "🎉 Quality over speed - No shortcuts - High confidence guaranteed!"
