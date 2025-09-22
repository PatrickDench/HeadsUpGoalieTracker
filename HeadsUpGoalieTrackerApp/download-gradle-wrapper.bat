@echo off
echo Downloading gradle-wrapper.jar...

REM Create directory if it doesn't exist
if not exist "android\gradle\wrapper" mkdir "android\gradle\wrapper"

REM Download gradle-wrapper.jar using PowerShell
powershell -Command "try { Invoke-WebRequest -Uri 'https://github.com/gradle/gradle/raw/v7.5.1/gradle/wrapper/gradle-wrapper.jar' -OutFile 'android\gradle\wrapper\gradle-wrapper.jar' -UseBasicParsing; Write-Host 'Download successful!' } catch { Write-Host 'Download failed. Please download manually from: https://github.com/gradle/gradle/raw/v7.5.1/gradle/wrapper/gradle-wrapper.jar' }"

echo.
echo Gradle wrapper setup complete!
echo You can now try: npm run android
pause
