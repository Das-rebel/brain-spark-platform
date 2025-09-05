#!/bin/bash

# Brain Spark App - Continuous Monitoring Script
# Monitors app performance, logs, and system resources

echo "📊 Starting Brain Spark App Monitoring..."
echo "========================================"

# Create monitoring directory
mkdir -p monitoring_logs
cd monitoring_logs

# Function to monitor app logs
monitor_logs() {
    echo "📝 Monitoring App Logs..."
    adb logcat -s "SecondBrain:*" "BrainSpark:*" "MainActivity:*" "System.err:*" > app_logs_$(date +%Y%m%d_%H%M%S).txt &
    LOG_PID=$!
    echo "Log monitoring started with PID: $LOG_PID"
}

# Function to monitor performance metrics
monitor_performance() {
    echo "⚡ Monitoring Performance Metrics..."
    
    while true; do
        echo "--- Performance Check at $(date) ---" >> performance_metrics.txt
        
        # Memory usage
        echo "Memory Usage:" >> performance_metrics.txt
        adb shell dumpsys meminfo com.secondbrain.app | grep "TOTAL" >> performance_metrics.txt
        
        # CPU usage
        echo "CPU Usage:" >> performance_metrics.txt
        adb shell top -n 1 | grep "com.secondbrain.app" >> performance_metrics.txt
        
        # Battery usage
        echo "Battery Usage:" >> performance_metrics.txt
        adb shell dumpsys battery | grep "level\|temperature" >> performance_metrics.txt
        
        # Network usage
        echo "Network Usage:" >> performance_metrics.txt
        adb shell dumpsys netstats | grep "com.secondbrain.app" >> performance_metrics.txt
        
        echo "--- End Performance Check ---" >> performance_metrics.txt
        echo "" >> performance_metrics.txt
        
        sleep 60  # Check every minute
    done
}

# Function to monitor UI responsiveness
monitor_ui_responsiveness() {
    echo "🎨 Monitoring UI Responsiveness..."
    
    while true; do
        echo "--- UI Responsiveness Check at $(date) ---" >> ui_responsiveness.txt
        
        # Check if app is responding
        if adb shell dumpsys activity activities | grep -q "com.secondbrain.app.*Resumed"; then
            echo "✅ App is responsive and active" >> ui_responsiveness.txt
        else
            echo "❌ App may be unresponsive" >> ui_responsiveness.txt
        fi
        
        # Check for ANR (Application Not Responding)
        if adb shell dumpsys activity | grep -q "ANR"; then
            echo "⚠️ ANR detected!" >> ui_responsiveness.txt
        fi
        
        # Check for crashes
        if adb shell dumpsys activity | grep -q "crashed"; then
            echo "💥 App crash detected!" >> ui_responsiveness.txt
        fi
        
        echo "--- End UI Check ---" >> ui_responsiveness.txt
        echo "" >> ui_responsiveness.txt
        
        sleep 30  # Check every 30 seconds
    done
}

# Function to monitor system resources
monitor_system_resources() {
    echo "🖥️ Monitoring System Resources..."
    
    while true; do
        echo "--- System Resources Check at $(date) ---" >> system_resources.txt
        
        # Overall system memory
        echo "System Memory:" >> system_resources.txt
        adb shell cat /proc/meminfo | grep "MemTotal\|MemAvailable" >> system_resources.txt
        
        # CPU load
        echo "CPU Load:" >> system_resources.txt
        adb shell cat /proc/loadavg >> system_resources.txt
        
        # Storage space
        echo "Storage Space:" >> system_resources.txt
        adb shell df /data >> system_resources.txt
        
        echo "--- End System Check ---" >> system_resources.txt
        echo "" >> system_resources.txt
        
        sleep 120  # Check every 2 minutes
    done
}

# Function to generate summary report
generate_summary() {
    echo "📋 Generating Summary Report..."
    
    while true; do
        echo "=== BRAIN SPARK APP MONITORING SUMMARY ===" > summary_report.txt
        echo "Generated at: $(date)" >> summary_report.txt
        echo "=========================================" >> summary_report.txt
        
        # App status
        echo "App Status:" >> summary_report.txt
        if adb shell dumpsys activity activities | grep -q "com.secondbrain.app.*Resumed"; then
            echo "✅ App is running and active" >> summary_report.txt
        else
            echo "❌ App is not running" >> summary_report.txt
        fi
        
        # Recent errors
        echo "Recent Errors:" >> summary_report.txt
        tail -10 app_logs_*.txt | grep -i "error\|exception\|crash" >> summary_report.txt 2>/dev/null || echo "No recent errors" >> summary_report.txt
        
        # Performance summary
        echo "Performance Summary:" >> summary_report.txt
        tail -5 performance_metrics.txt >> summary_report.txt 2>/dev/null || echo "No performance data" >> summary_report.txt
        
        echo "=========================================" >> summary_report.txt
        
        sleep 300  # Generate report every 5 minutes
    done
}

# Start all monitoring functions
echo "🚀 Starting all monitoring services..."

monitor_logs &
monitor_performance &
monitor_ui_responsiveness &
monitor_system_resources &
generate_summary &

echo "✅ All monitoring services started!"
echo "Monitoring logs will be saved in: monitoring_logs/"
echo "Press Ctrl+C to stop monitoring"

# Wait for all background processes
wait
