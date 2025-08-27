# Brain Spark Android Installation Guide

## 📱 Installing on Vivo Phone via ADB

### Prerequisites
- Android Debug Bridge (ADB) installed on your computer
- USB cable to connect your phone
- Developer options enabled on your Vivo phone

### Step-by-Step Installation

#### 1. Enable Developer Options on Vivo Phone
1. Go to **Settings** → **About Phone**
2. Tap **Build Number** 7 times
3. Go to **Settings** → **Additional Settings** → **Developer Options**
4. Enable **USB Debugging**
5. Enable **Install via USB** (if available)
6. Enable **USB Debugging (Security Settings)** (if available)

#### 2. Connect Your Phone
1. Connect phone via USB cable
2. Select **File Transfer** or **MTP** mode
3. Allow USB debugging when prompted
4. Check "Always allow from this computer"

#### 3. Install the APK
```bash
# Check if device is connected
adb devices

# Install the APK
adb -s [DEVICE_ID] install -r platforms/android/app/build/outputs/apk/debug/app-debug.apk

# Launch the app
adb -s [DEVICE_ID] shell am start -n com.secondbrain.app/.MainActivity
```

#### 4. Verify Installation
```bash
# Check if app is installed
adb -s [DEVICE_ID] shell pm list packages | grep secondbrain

# Check app version
adb -s [DEVICE_ID] shell dumpsys package com.secondbrain.app | grep versionName
```

### Troubleshooting Vivo Phone Connection

#### If device shows as "offline":
1. Disconnect and reconnect USB cable
2. Try different USB ports
3. Check USB debugging popup on phone
4. Restart ADB server: `adb kill-server && adb start-server`

#### Vivo-specific Settings:
- **Settings** → **Additional Settings** → **Developer Options**
- Enable **USB Debugging**
- Enable **Install via USB**
- Disable **Verify apps over USB** (if available)

### App Information
- **Package Name**: `com.secondbrain.app`
- **Version**: 1.0
- **APK Size**: ~13MB
- **Target SDK**: Android 13 (API 33)

### Features Available
- Bookmark management
- Learning paths
- AI-powered content organization
- Brain Spark design system
- Responsive UI optimized for mobile

### Support
If you encounter any issues:
1. Check USB debugging is enabled
2. Try different USB cables
3. Restart both phone and computer
4. Check Vivo-specific developer options
