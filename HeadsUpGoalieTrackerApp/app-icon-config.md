# App Icon Configuration

## Required Icon Sizes

### Android
- **mipmap-hdpi**: 72x72 pixels
- **mipmap-mdpi**: 48x48 pixels  
- **mipmap-xhdpi**: 96x96 pixels
- **mipmap-xxhdpi**: 144x144 pixels
- **mipmap-xxxhdpi**: 192x192 pixels

### iOS
- **App Icon**: 1024x1024 pixels (App Store)
- **iPhone**: 180x180 pixels (iPhone 6 Plus and later)
- **iPad**: 167x167 pixels (iPad Pro)
- **Settings**: 58x58 pixels
- **Spotlight**: 120x120 pixels

## Icon Design Guidelines

Based on the hockey puck image provided, the app icon should feature:

1. **Blue Hockey Puck**: Central element, vibrant blue (#2196F3)
2. **Reddish-Orange Arc**: Goalie barrier element (#FF5722)
3. **Motion Trail**: Pixelated trail effect in reddish-orange
4. **Black Background**: High contrast background (#000000)
5. **Modern, Clean Design**: Sharp edges and bold colors

## Implementation Steps

1. Create the icon in 1024x1024 resolution
2. Generate all required sizes using image editing software
3. Place icons in appropriate platform directories
4. Update platform-specific configuration files

## File Locations

### Android
```
android/app/src/main/res/
├── mipmap-hdpi/ic_launcher.png (72x72)
├── mipmap-mdpi/ic_launcher.png (48x48)
├── mipmap-xhdpi/ic_launcher.png (96x96)
├── mipmap-xxhdpi/ic_launcher.png (144x144)
└── mipmap-xxxhdpi/ic_launcher.png (192x192)
```

### iOS
```
ios/HeadsUpGoalieTrackerApp/
├── Images.xcassets/AppIcon.appiconset/
│   ├── Contents.json
│   ├── icon-1024.png (1024x1024)
│   ├── icon-180.png (180x180)
│   ├── icon-167.png (167x167)
│   ├── icon-120.png (120x120)
│   └── icon-58.png (58x58)
```

## Design Specifications

- **Style**: Modern, graphic, abstract
- **Colors**: Blue (#2196F3), Reddish-Orange (#FF5722), Black (#000000)
- **Elements**: Hockey puck, goalie arc, motion trail pixels
- **Theme**: Hockey, goalie tracking, digital/speed
- **Mood**: Dynamic, professional, sports-focused
