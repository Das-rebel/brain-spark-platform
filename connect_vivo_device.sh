#!/bin/bash

# =============================================================================
# Vivo Phone Connection Helper Script
# =============================================================================

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${PURPLE}📱 Vivo Phone Connection Helper${NC}"
echo -e "${PURPLE}===============================${NC}"
echo ""

# Function to check device status
check_device_status() {
    echo -e "${BLUE}🔍 Checking connected devices...${NC}"
    adb devices -l
    echo ""
    
    DEVICE_COUNT=$(adb devices | grep -v "List of devices" | grep -v "^$" | wc -l)
    
    if [ "$DEVICE_COUNT" -eq 0 ]; then
        echo -e "${RED}❌ No devices found${NC}"
        return 1
    else
        echo -e "${CYAN}📱 Found $DEVICE_COUNT device(s)${NC}"
        return 0
    fi
}

# Function to restart ADB server
restart_adb() {
    echo -e "${BLUE}🔄 Restarting ADB server...${NC}"
    adb kill-server
    sleep 2
    adb start-server
    sleep 3
    echo -e "${GREEN}✅ ADB server restarted${NC}"
    echo ""
}

# Function to fix offline device
fix_offline_device() {
    echo -e "${BLUE}🔧 Attempting to fix offline device...${NC}"
    
    # Get device ID (even if offline)
    DEVICE_ID=$(adb devices | grep -E "(offline|device)" | head -1 | awk '{print $1}')
    
    if [ ! -z "$DEVICE_ID" ]; then
        echo -e "${CYAN}   Device ID: $DEVICE_ID${NC}"
        
        # Try to reconnect
        echo -e "${CYAN}   Attempting reconnection...${NC}"
        adb -s "$DEVICE_ID" kill-server 2>/dev/null || true
        adb -s "$DEVICE_ID" disconnect 2>/dev/null || true
        sleep 2
        adb connect "$DEVICE_ID" 2>/dev/null || true
    fi
    
    echo ""
}

# Function to show Vivo-specific instructions
show_vivo_instructions() {
    echo -e "${YELLOW}📋 Vivo Phone Setup Instructions:${NC}"
    echo -e "${YELLOW}===================================${NC}"
    echo ""
    echo -e "${CYAN}1. Enable Developer Options:${NC}"
    echo -e "   • Go to ${YELLOW}Settings${NC} → ${YELLOW}About Phone${NC}"
    echo -e "   • Tap ${YELLOW}Build Number${NC} 7 times"
    echo -e "   • Enter your phone's password/PIN"
    echo ""
    echo -e "${CYAN}2. Enable USB Debugging:${NC}"
    echo -e "   • Go to ${YELLOW}Settings${NC} → ${YELLOW}Additional Settings${NC} → ${YELLOW}Developer Options${NC}"
    echo -e "   • Enable ${YELLOW}USB Debugging${NC}"
    echo -e "   • Enable ${YELLOW}Install via USB${NC} (if available)"
    echo -e "   • Enable ${YELLOW}USB Debugging (Security Settings)${NC} (if available)"
    echo ""
    echo -e "${CYAN}3. Connect via USB:${NC}"
    echo -e "   • Use original USB cable"
    echo -e "   • Select ${YELLOW}File Transfer (MTP)${NC} mode"
    echo -e "   • Allow USB debugging popup"
    echo -e "   • Check ${YELLOW}Always allow from this computer${NC}"
    echo ""
    echo -e "${CYAN}4. Vivo-specific Settings:${NC}"
    echo -e "   • Go to ${YELLOW}Settings${NC} → ${YELLOW}Security${NC} → ${YELLOW}Unknown Sources${NC}"
    echo -e "   • Enable installation from unknown sources"
    echo -e "   • Some Vivo phones: ${YELLOW}Settings${NC} → ${YELLOW}Privacy${NC} → ${YELLOW}Device Administration${NC}"
    echo ""
}

# Function to test device connection
test_connection() {
    echo -e "${BLUE}🧪 Testing device connection...${NC}"
    
    DEVICE_ID=$(adb devices | grep "device" | head -1 | awk '{print $1}')
    
    if [ -z "$DEVICE_ID" ]; then
        echo -e "${RED}❌ No device in 'device' state${NC}"
        return 1
    fi
    
    echo -e "${CYAN}   Device ID: $DEVICE_ID${NC}"
    
    # Test basic ADB command
    MODEL=$(adb -s "$DEVICE_ID" shell getprop ro.product.model 2>/dev/null)
    
    if [ ! -z "$MODEL" ]; then
        echo -e "${GREEN}✅ Device connected: $MODEL${NC}"
        
        # Get more device info
        ANDROID_VERSION=$(adb -s "$DEVICE_ID" shell getprop ro.build.version.release 2>/dev/null)
        API_LEVEL=$(adb -s "$DEVICE_ID" shell getprop ro.build.version.sdk 2>/dev/null)
        
        echo -e "${CYAN}   Android Version: $ANDROID_VERSION (API $API_LEVEL)${NC}"
        return 0
    else
        echo -e "${RED}❌ Device not responding to commands${NC}"
        return 1
    fi
}

# Function to enable wireless debugging (Android 11+)
enable_wireless_debugging() {
    echo -e "${BLUE}📶 Checking wireless debugging capability...${NC}"
    
    DEVICE_ID=$(adb devices | grep "device" | head -1 | awk '{print $1}')
    
    if [ ! -z "$DEVICE_ID" ]; then
        API_LEVEL=$(adb -s "$DEVICE_ID" shell getprop ro.build.version.sdk 2>/dev/null)
        
        if [ "$API_LEVEL" -ge 30 ]; then
            echo -e "${GREEN}✅ Device supports wireless debugging${NC}"
            echo -e "${CYAN}   To enable wireless debugging:${NC}"
            echo -e "${CYAN}   1. Go to Developer Options${NC}"
            echo -e "${CYAN}   2. Enable 'Wireless Debugging'${NC}"
            echo -e "${CYAN}   3. Tap 'Pair device with pairing code'${NC}"
        else
            echo -e "${YELLOW}⚠️  Wireless debugging requires Android 11+ (API 30+)${NC}"
        fi
    fi
    echo ""
}

# Main connection workflow
main() {
    # Step 1: Check current status
    if ! check_device_status; then
        show_vivo_instructions
        echo -e "${YELLOW}📱 Please connect your Vivo phone and try again${NC}"
        exit 1
    fi
    
    # Step 2: Check if device is offline
    OFFLINE_COUNT=$(adb devices | grep "offline" | wc -l)
    
    if [ "$OFFLINE_COUNT" -gt 0 ]; then
        echo -e "${YELLOW}⚠️  Device is offline. Attempting to fix...${NC}"
        restart_adb
        fix_offline_device
        sleep 3
        check_device_status
    fi
    
    # Step 3: Test connection
    if test_connection; then
        echo ""
        echo -e "${GREEN}🎉 SUCCESS! Device is ready for deployment${NC}"
        echo ""
        enable_wireless_debugging
        
        echo -e "${PURPLE}🚀 Ready to deploy Brain Spark Enhanced app!${NC}"
        echo -e "${CYAN}   Run: ./deploy_vivo_enhanced_app.sh${NC}"
    else
        echo ""
        echo -e "${YELLOW}❌ Connection issues detected${NC}"
        echo ""
        restart_adb
        sleep 3
        
        if test_connection; then
            echo -e "${GREEN}✅ Fixed! Device is now ready${NC}"
        else
            echo ""
            show_vivo_instructions
            echo ""
            echo -e "${RED}🔧 TROUBLESHOOTING STEPS:${NC}"
            echo -e "${RED}1. Disconnect and reconnect USB cable${NC}"
            echo -e "${RED}2. Try a different USB port${NC}"
            echo -e "${RED}3. Use a different USB cable${NC}"
            echo -e "${RED}4. Restart your phone${NC}"
            echo -e "${RED}5. Disable and re-enable USB debugging${NC}"
            echo ""
        fi
    fi
}

# Run the connection helper
main "$@"
