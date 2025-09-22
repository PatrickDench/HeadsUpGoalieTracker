#!/usr/bin/env node

/**
 * Icon Generation Script for Heads Up Goalie Tracker
 * 
 * This script helps generate app icons in all required sizes
 * from a base 1024x1024 image.
 * 
 * Usage:
 * 1. Place your 1024x1024 app icon in src/assets/images/app-icon-1024.png
 * 2. Run: node scripts/generate-icons.js
 * 3. The script will generate all required icon sizes
 */

const fs = require('fs');
const path = require('path');

// Icon size configurations
const iconSizes = {
  // Android sizes
  android: {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
  },
  // iOS sizes
  ios: {
    'icon-20@2x': 40,
    'icon-20@3x': 60,
    'icon-29@2x': 58,
    'icon-29@3x': 87,
    'icon-40@2x': 80,
    'icon-40@3x': 120,
    'icon-60@2x': 120,
    'icon-60@3x': 180,
    'icon-76': 76,
    'icon-76@2x': 152,
    'icon-83.5@2x': 167,
    'icon-1024': 1024,
  },
  // General sizes
  general: {
    'app-icon-512': 512,
    'app-icon-256': 256,
    'app-icon-128': 128,
    'app-icon-64': 64,
  }
};

// Base paths
const baseImagePath = path.join(__dirname, '../src/assets/images/app-icon-1024.png');
const outputDir = path.join(__dirname, '../src/assets/images/generated');

// Create output directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

console.log('🏒 Heads Up Goalie Tracker - Icon Generator');
console.log('==========================================');

// Check if base image exists
if (!fs.existsSync(baseImagePath)) {
  console.log('❌ Base image not found!');
  console.log('Please place your 1024x1024 app icon at:');
  console.log(baseImagePath);
  console.log('');
  console.log('Expected image specifications:');
  console.log('- Size: 1024x1024 pixels');
  console.log('- Format: PNG');
  console.log('- Design: Blue hockey puck with reddish-orange arc and motion trail');
  console.log('- Background: Black');
  console.log('- Colors: #2196F3 (blue), #FF5722 (orange), #000000 (black)');
  process.exit(1);
}

console.log('✅ Base image found!');
console.log('📁 Output directory:', outputDir);
console.log('');

// Generate icon manifest
const manifest = {
  name: 'Heads Up Goalie Tracker Icons',
  version: '1.0.0',
  description: 'App icons generated from base 1024x1024 image',
  generated: new Date().toISOString(),
  sizes: {
    android: iconSizes.android,
    ios: iconSizes.ios,
    general: iconSizes.general,
  },
  instructions: {
    android: 'Copy the generated icons to android/app/src/main/res/mipmap-*/ic_launcher.png',
    ios: 'Copy the generated icons to ios/HeadsUpGoalieTrackerApp/Images.xcassets/AppIcon.appiconset/',
    general: 'Use these for general app icon purposes',
  }
};

// Write manifest file
fs.writeFileSync(
  path.join(outputDir, 'icon-manifest.json'),
  JSON.stringify(manifest, null, 2)
);

console.log('📋 Icon sizes to generate:');
console.log('');

// Android icons
console.log('🤖 Android Icons:');
Object.entries(iconSizes.android).forEach(([folder, size]) => {
  console.log(`  ${folder}/ic_launcher.png: ${size}x${size}`);
});

console.log('');

// iOS icons
console.log('🍎 iOS Icons:');
Object.entries(iconSizes.ios).forEach(([name, size]) => {
  console.log(`  ${name}.png: ${size}x${size}`);
});

console.log('');

// General icons
console.log('📱 General Icons:');
Object.entries(iconSizes.general).forEach(([name, size]) => {
  console.log(`  ${name}.png: ${size}x${size}`);
});

console.log('');

console.log('⚠️  Note: This script only creates the manifest and directory structure.');
console.log('You will need to use an image editing tool (like Photoshop, GIMP, or online tools)');
console.log('to actually resize the base image to all required sizes.');
console.log('');

console.log('🛠️  Recommended tools:');
console.log('- Online: https://appicon.co/ (automatically generates all sizes)');
console.log('- Desktop: Adobe Photoshop, GIMP, or ImageMagick');
console.log('- Command line: ImageMagick (magick convert input.png -resize 72x72 output.png)');
console.log('');

console.log('📁 Generated manifest saved to:', path.join(outputDir, 'icon-manifest.json'));
console.log('✅ Icon generation setup complete!');
