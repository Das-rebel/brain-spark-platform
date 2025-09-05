#!/bin/bash

# Brain Spark App - Continuous Testing Script
# This script continuously tests all UI components and features

echo "🧠✨ Starting Brain Spark App Continuous Testing..."
echo "=================================================="

# Function to test dashboard navigation
test_dashboard_navigation() {
    echo "📱 Testing Dashboard Navigation..."
    
    # Test bottom navigation tabs
    adb shell input tap 270 2300  # Dashboard tab
    sleep 2
    adb shell input tap 540 2300  # Bookmarks tab  
    sleep 2
    adb shell input tap 810 2300  # Collections tab
    sleep 2
    adb shell input tap 270 2300  # Back to Dashboard
    sleep 2
    
    echo "✅ Dashboard Navigation Test Complete"
}

# Function to test bookmark management
test_bookmark_features() {
    echo "🔖 Testing Bookmark Management..."
    
    # Navigate to bookmarks
    adb shell input tap 540 2300
    sleep 2
    
    # Test bookmark creation
    adb shell input tap 900 100  # Add bookmark button
    sleep 2
    
    # Test search functionality
    adb shell input tap 540 200  # Search bar
    adb shell input text "React"
    sleep 1
    adb shell input keyevent 66  # Enter key
    sleep 2
    
    # Go back to dashboard
    adb shell input tap 270 2300
    sleep 2
    
    echo "✅ Bookmark Management Test Complete"
}

# Function to test learning paths
test_learning_paths() {
    echo "📚 Testing Learning Paths..."
    
    # Navigate to learning paths
    adb shell input tap 810 2300
    sleep 2
    
    # Test path creation
    adb shell input tap 900 100  # Create path button
    sleep 2
    
    # Go back to dashboard
    adb shell input tap 270 2300
    sleep 2
    
    echo "✅ Learning Paths Test Complete"
}

# Function to test AI features
test_ai_features() {
    echo "🤖 Testing AI Features..."
    
    # Test AI chat
    adb shell input tap 540 1800  # AI chat area
    sleep 2
    
    # Test content summarization
    adb shell input tap 540 1600  # Content area
    sleep 2
    
    # Go back to dashboard
    adb shell input tap 270 2300
    sleep 2
    
    echo "✅ AI Features Test Complete"
}

# Function to test responsive design
test_responsive_design() {
    echo "📐 Testing Responsive Design..."
    
    # Test landscape orientation
    adb shell content insert --uri content://settings/system --bind name:s:accelerometer_rotation --bind value:i:1
    sleep 3
    
    # Test portrait orientation
    adb shell content insert --uri content://settings/system --bind name:s:accelerometer_rotation --bind value:i:0
    sleep 3
    
    echo "✅ Responsive Design Test Complete"
}

# Function to test glassmorphism effects
test_glassmorphism() {
    echo "✨ Testing Glassmorphism Effects..."
    
    # Test card interactions
    adb shell input tap 540 800  # Main dashboard card
    sleep 1
    adb shell input tap 540 1000  # Stats card
    sleep 1
    adb shell input tap 540 1200  # Progress card
    sleep 1
    
    echo "✅ Glassmorphism Effects Test Complete"
}

# Function to test performance
test_performance() {
    echo "⚡ Testing Performance..."
    
    # Check memory usage
    adb shell dumpsys meminfo com.secondbrain.app | grep "TOTAL"
    
    # Check CPU usage
    adb shell top -n 1 | grep "com.secondbrain.app"
    
    echo "✅ Performance Test Complete"
}

# Main testing loop
main() {
    echo "🚀 Starting continuous testing loop..."
    echo "Press Ctrl+C to stop testing"
    
    while true; do
        echo ""
        echo "🔄 Starting new testing cycle at $(date)"
        echo "=========================================="
        
        # Run all tests
        test_dashboard_navigation
        test_bookmark_features
        test_learning_paths
        test_ai_features
        test_responsive_design
        test_glassmorphism
        test_performance
        
        echo ""
        echo "✅ Testing cycle complete. Waiting 30 seconds before next cycle..."
        echo "=========================================="
        sleep 30
    done
}

# Run main function
main
