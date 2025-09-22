@echo off
echo Setting up Android project files...

REM Create gradle wrapper directory if it doesn't exist
if not exist "android\gradle\wrapper" mkdir "android\gradle\wrapper"

REM Download gradle-wrapper.jar
echo Downloading gradle-wrapper.jar...
powershell -Command "Invoke-WebRequest -Uri 'https://github.com/gradle/gradle/raw/v7.5.1/gradle/wrapper/gradle-wrapper.jar' -OutFile 'android\gradle\wrapper\gradle-wrapper.jar'"

REM Create debug keystore
echo Creating debug keystore...
cd android\app
keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
cd ..\..

echo Android setup complete!
echo You can now run: npm run android
pause
