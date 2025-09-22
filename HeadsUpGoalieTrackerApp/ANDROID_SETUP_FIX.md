# Android Setup Fix

## The Problem
The `npm run android` command is failing because:
1. Missing `gradlew.bat` file
2. Missing `gradle-wrapper.jar` file
3. Missing debug keystore

## Quick Fix Options

### Option 1: Use React Native CLI (Recommended)
The easiest way to fix this is to regenerate the Android project using the React Native CLI:

```bash
# Navigate to your project directory
cd HeadsUpGoalieTrackerApp

# Remove the existing android folder
rmdir /s android

# Initialize a new React Native project in a temporary location
npx react-native init TempProject --template react-native-template-typescript

# Copy the android folder from the temp project
xcopy TempProject\android android /E /I

# Remove the temp project
rmdir /s TempProject

# Now try running the app
npm run android
```

### Option 2: Manual File Download
If you prefer to fix it manually:

1. **Download gradle-wrapper.jar**:
   - Go to: https://github.com/gradle/gradle/raw/v7.5.1/gradle/wrapper/gradle-wrapper.jar
   - Save it as: `android/gradle/wrapper/gradle-wrapper.jar`

2. **Create debug keystore**:
   ```bash
   cd android\app
   keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
   cd ..\..
   ```

3. **Run the app**:
   ```bash
   npm run android
   ```

### Option 3: Use the Setup Script
Run the provided setup script:

```bash
# Make sure you're in the project directory
cd HeadsUpGoalieTrackerApp

# Run the setup script
setup-android.bat
```

## Prerequisites
Make sure you have:
- ✅ Java Development Kit (JDK) 11 or higher
- ✅ Android Studio installed
- ✅ Android SDK configured
- ✅ ANDROID_HOME environment variable set

## Verify Setup
After fixing, run:
```bash
npx react-native doctor
```

This should show all green checkmarks for Android setup.

## Common Issues

### "gradlew.bat is not recognized"
- The gradle wrapper files are missing
- Use Option 1 above to regenerate them

### "JAVA_HOME is not set"
- Install JDK 11 or higher
- Set JAVA_HOME environment variable
- Restart your terminal

### "Android SDK not found"
- Install Android Studio
- Set ANDROID_HOME environment variable
- Install Android SDK through Android Studio

### "No connected devices"
- Start an Android emulator in Android Studio
- Or connect a physical Android device with USB debugging enabled

## Next Steps
Once the Android setup is working:
1. Start an Android emulator or connect a device
2. Run `npm run android`
3. The app should build and install on your device/emulator
