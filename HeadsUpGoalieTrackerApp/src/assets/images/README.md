# App Assets

## Images Directory

This directory contains all the image assets for the Heads Up Goalie Tracker app.

### Required Images

1. **App Icon** (hockey puck design)
   - `app-icon-1024.png` - 1024x1024 pixels (App Store)
   - `app-icon-512.png` - 512x512 pixels (Android)
   - `app-icon-256.png` - 256x256 pixels (General use)
   - `app-icon-128.png` - 128x128 pixels (Small icons)
   - `app-icon-64.png` - 64x64 pixels (Very small icons)

2. **Splash Screen Background**
   - `splash-background.png` - Full screen background
   - `splash-logo.png` - App logo for splash screen

3. **Goalie Heatmap Image**
   - `goalie-heatmap.png` - The goalie image for shot location selection

### Design Specifications

#### App Icon Design
Based on the provided hockey puck image:

- **Background**: Solid black (#000000)
- **Hockey Puck**: Vibrant blue (#2196F3), cylindrical shape
- **Goalie Arc**: Reddish-orange (#FF5722), curved barrier
- **Motion Trail**: Pixelated squares in reddish-orange, decreasing in size
- **Style**: Modern, graphic, abstract representation

#### Color Palette
- Primary Blue: #2196F3
- Accent Orange: #FF5722
- Background Black: #000000
- Text White: #FFFFFF
- Text Gray: #CCCCCC

### Usage Instructions

1. Place all image files in this directory
2. Update the splash screen component to use the actual images
3. Configure platform-specific icon files
4. Test on both iOS and Android devices

### File Naming Convention

- Use lowercase letters and hyphens
- Include size in filename when applicable
- Use descriptive names for different variants
- Maintain consistent naming across platforms
