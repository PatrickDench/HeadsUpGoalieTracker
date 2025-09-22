# Splash Screen & App Icon Setup Guide

This guide explains how to set up the splash screen and app icon for the Heads Up Goalie Tracker app using the provided hockey puck image.

## 🎨 Design Overview

The app uses a stylized hockey puck design featuring:
- **Blue Hockey Puck**: Central element (#2196F3)
- **Reddish-Orange Arc**: Goalie barrier (#FF5722) 
- **Motion Trail**: Pixelated squares in decreasing sizes
- **Black Background**: High contrast (#000000)

## 🚀 Splash Screen

The splash screen is already implemented and will display automatically when the app starts. It features:

- Animated hockey puck icon with goalie arc and motion trail
- "Heads Up Goalie Tracker" title
- "Track. Analyze. Improve." tagline
- Loading animation with dots
- 3-second display duration

### Customization

To customize the splash screen, edit `src/components/SplashScreen.tsx`:

```typescript
// Change colors
const colors = {
  puck: '#2196F3',        // Blue hockey puck
  arc: '#FF5722',         // Reddish-orange arc
  background: '#000000',  // Black background
  text: '#FFFFFF',        // White text
};

// Change timing
const SPLASH_DURATION = 3000; // 3 seconds
```

## 📱 App Icon Setup

### Step 1: Prepare Base Image

1. Create a 1024x1024 pixel image with the hockey puck design
2. Save as PNG with transparent background (optional)
3. Place in `src/assets/images/app-icon-1024.png`

### Step 2: Generate All Sizes

Run the icon generation script:

```bash
node scripts/generate-icons.js
```

This will create a manifest with all required sizes.

### Step 3: Create Icon Files

Use an image editing tool to create all required sizes:

#### Android Icons
- `mipmap-mdpi/ic_launcher.png` - 48x48
- `mipmap-hdpi/ic_launcher.png` - 72x72
- `mipmap-xhdpi/ic_launcher.png` - 96x96
- `mipmap-xxhdpi/ic_launcher.png` - 144x144
- `mipmap-xxxhdpi/ic_launcher.png` - 192x192

#### iOS Icons
- `icon-20@2x.png` - 40x40
- `icon-20@3x.png` - 60x60
- `icon-29@2x.png` - 58x58
- `icon-29@3x.png` - 87x87
- `icon-40@2x.png` - 80x80
- `icon-40@3x.png` - 120x120
- `icon-60@2x.png` - 120x120
- `icon-60@3x.png` - 180x180
- `icon-76.png` - 76x76
- `icon-76@2x.png` - 152x152
- `icon-83.5@2x.png` - 167x167
- `icon-1024.png` - 1024x1024

### Step 4: Place Icons

#### Android
Copy icons to:
```
android/app/src/main/res/
├── mipmap-mdpi/ic_launcher.png
├── mipmap-hdpi/ic_launcher.png
├── mipmap-xhdpi/ic_launcher.png
├── mipmap-xxhdpi/ic_launcher.png
└── mipmap-xxxhdpi/ic_launcher.png
```

#### iOS
Copy icons to:
```
ios/HeadsUpGoalieTrackerApp/Images.xcassets/AppIcon.appiconset/
├── Contents.json (already configured)
├── icon-20@2x.png
├── icon-20@3x.png
├── icon-29@2x.png
├── icon-29@3x.png
├── icon-40@2x.png
├── icon-40@3x.png
├── icon-60@2x.png
├── icon-60@3x.png
├── icon-76.png
├── icon-76@2x.png
├── icon-83.5@2x.png
└── icon-1024.png
```

## 🛠️ Tools for Icon Generation

### Online Tools (Recommended)
- **AppIcon.co**: https://appicon.co/
  - Upload 1024x1024 image
  - Automatically generates all required sizes
  - Downloads as zip file with organized folders

### Desktop Tools
- **Adobe Photoshop**: Professional image editing
- **GIMP**: Free alternative to Photoshop
- **Sketch**: Mac-only design tool
- **Figma**: Web-based design tool

### Command Line Tools
- **ImageMagick**: 
  ```bash
  magick convert app-icon-1024.png -resize 72x72 ic_launcher.png
  ```

## 🎯 Design Guidelines

### App Icon Best Practices
1. **Keep it simple**: Icons should be recognizable at small sizes
2. **Use high contrast**: Ensure visibility on various backgrounds
3. **Avoid text**: Icons should work without reading text
4. **Test at small sizes**: Verify readability at 29x29 pixels
5. **Follow platform guidelines**: iOS and Android have specific requirements

### Color Specifications
- **Primary Blue**: #2196F3 (hockey puck)
- **Accent Orange**: #FF5722 (goalie arc)
- **Background**: #000000 (black)
- **Text**: #FFFFFF (white)

## 🔧 Troubleshooting

### Common Issues

1. **Icons not showing**: Ensure files are in correct directories with exact names
2. **Blurry icons**: Use exact pixel dimensions, avoid scaling
3. **Wrong colors**: Check color profiles and transparency settings
4. **Build errors**: Verify file paths and naming conventions

### Testing
1. Build and run on both iOS and Android
2. Check app icon in device settings
3. Verify splash screen displays correctly
4. Test on different screen sizes and densities

## 📋 Checklist

- [ ] Create 1024x1024 base image
- [ ] Generate all required icon sizes
- [ ] Place Android icons in correct directories
- [ ] Place iOS icons in correct directories
- [ ] Test on iOS device/simulator
- [ ] Test on Android device/emulator
- [ ] Verify splash screen animation
- [ ] Check app icon in device settings

## 🎨 Alternative Designs

If you want to modify the design:

1. **Color variations**: Try different color schemes
2. **Simplified version**: Remove motion trail for cleaner look
3. **3D effect**: Add shadows and gradients
4. **Text inclusion**: Add "H" or "GT" for brand recognition

Remember to maintain the hockey theme and ensure the icon is recognizable at small sizes!
