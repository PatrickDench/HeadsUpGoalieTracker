# Heads Up Goalie Tracker App

A React Native mobile application for tracking hockey goalie statistics during live games. Features large, easy-to-use buttons for quick data entry and comprehensive rebound tracking with visual heatmaps.

## Features

### 🏒 Live Game Tracking
- **Large Buttons**: Easy-to-press buttons for quick shot and goal tracking during games
- **Multiple Goalies**: Track multiple goalies in a single game
- **Offline Support**: Works without internet connection, syncs when online
- **Manual Sync**: Control when to upload data to the cloud

### 📊 Comprehensive Statistics
- **Shots & Goals**: Track total shots faced and goals against
- **Rebound Categories**: 5-point scoring system (Possession: 5, Corners: 4, Square: 3, Weakside: 2, Goal: 1)
- **Shot Location**: Visual selection of where shots hit the goalie
- **Save Percentage**: Automatic calculation of goalie performance

### 🎯 Goalie Management
- **Profile Creation**: Add multiple goalie profiles with names, numbers, and teams
- **Heatmap Visualization**: Visual representation of rebound patterns
- **Game History**: Complete history of all tracked games
- **Performance Analytics**: Detailed statistics and trends

### 🔄 Data Synchronization
- **Local Storage**: All data stored locally for offline access
- **Cloud Backup**: Firebase integration for data backup and sync
- **Status Indicators**: Clear visual feedback on sync status
- **Manual Control**: Choose when to sync data

## Installation

### Prerequisites
- Node.js (v16 or higher)
- React Native development environment
- iOS Simulator or Android Emulator (or physical device)

### Setup
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. For iOS:
   ```bash
   cd ios && pod install && cd ..
   ```

4. Configure Firebase:
   - Create a Firebase project
   - Download the configuration files
   - Update `src/config/firebase.ts` with your Firebase configuration

5. Run the app:
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   ```

## Usage

### Starting a Game
1. Open the app and navigate to the "Live Game" tab
2. Tap "Start New Game"
3. Select a goalie from your saved profiles
4. Begin tracking shots and goals with the large buttons

### Tracking Rebounds
1. When a rebound occurs, tap the appropriate category button
2. A shot location selection screen will appear
3. Tap on the goalie image where the shot hit
4. Confirm the selection

### Managing Goalies
1. Navigate to the "Goalies" tab
2. Tap "Add Goalie" to create new profiles
3. View heatmaps by tapping "Heatmap" on any goalie
4. Delete goalies by tapping the delete button

### Syncing Data
1. Go to the "Settings" tab
2. Check your connection status
3. Tap "Sync All Games" to upload pending data
4. View sync status indicators throughout the app

## Project Structure

```
src/
├── components/          # Reusable UI components
│   └── ShotLocationModal.tsx
├── config/             # Configuration files
│   └── firebase.ts
├── screens/            # Main app screens
│   ├── GameTrackerScreen.tsx
│   ├── GoalieManagerScreen.tsx
│   ├── AddGoalieScreen.tsx
│   ├── GoalieHeatmapScreen.tsx
│   ├── GameHistoryScreen.tsx
│   └── SettingsScreen.tsx
├── services/           # Data services
│   ├── StorageService.ts
│   └── FirebaseService.ts
├── types/              # TypeScript type definitions
│   └── index.ts
└── App.tsx            # Main app component
```

## Data Models

### Goalie
- `id`: Unique identifier
- `name`: Goalie's name
- `number`: Jersey number (optional)
- `team`: Team name (optional)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Game
- `id`: Unique identifier
- `date`: Game date
- `opponent`: Opposing team
- `location`: Game location
- `goalieId`: Associated goalie ID
- `goalieName`: Goalie's name
- `shots`: Total shots faced
- `goalsAgainst`: Goals allowed
- `rebounds`: Array of rebound records
- `syncStatus`: Upload status ('not_uploaded', 'uploading', 'uploaded')

### Rebound
- `id`: Unique identifier
- `category`: Rebound type (Possession, Corners, Square, Weakside, Goal)
- `shotLocation`: Where the shot hit (x, y coordinates and zone)
- `timestamp`: When the rebound occurred

## Technologies Used

- **React Native**: Cross-platform mobile development
- **TypeScript**: Type-safe JavaScript
- **Firebase**: Backend services and data storage
- **AsyncStorage**: Local data persistence
- **React Navigation**: Screen navigation
- **Vector Icons**: UI icons and graphics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.
