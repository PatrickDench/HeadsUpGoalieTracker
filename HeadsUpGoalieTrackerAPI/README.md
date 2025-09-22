# Heads Up Goalie Tracker API

Firebase backend for the Heads Up Goalie Tracker mobile application. Provides cloud storage, real-time synchronization, and advanced analytics for hockey goalie statistics.

## Features

### 🔥 Firebase Services
- **Firestore**: NoSQL database for goalie profiles and game data
- **Authentication**: Secure user authentication and data access
- **Cloud Functions**: Server-side logic for statistics and analytics
- **Hosting**: Web interface for API documentation

### 📊 Data Management
- **Goalie Profiles**: CRUD operations for goalie management
- **Game Tracking**: Store and retrieve game statistics
- **Rebound Data**: Detailed shot location and category tracking
- **Real-time Sync**: Automatic data synchronization across devices

### 🎯 Advanced Analytics
- **Statistics Calculation**: Automatic computation of save percentages and averages
- **Heatmap Generation**: Zone-based rebound analysis
- **Data Export**: Complete data backup and export functionality
- **Performance Metrics**: Comprehensive goalie performance tracking

### 🔒 Security
- **Firestore Rules**: Secure data access with user-based permissions
- **Authentication**: Firebase Auth integration
- **Data Validation**: Server-side data validation and sanitization

## Installation

### Prerequisites
- Node.js (v18 or higher)
- Firebase CLI
- Firebase project with billing enabled

### Setup
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   cd functions && npm install && cd ..
   ```

3. Login to Firebase:
   ```bash
   firebase login
   ```

4. Initialize Firebase project:
   ```bash
   firebase init
   ```

5. Configure your Firebase project ID in `firebase.json`

6. Deploy the backend:
   ```bash
   npm run deploy
   ```

## Development

### Local Development
Start the Firebase emulators for local development:

```bash
npm run serve
```

This will start:
- Firestore emulator on port 8080
- Functions emulator on port 5001
- Authentication emulator on port 9099
- Hosting emulator on port 5000
- Emulator UI on port 4000

### Building Functions
```bash
npm run build
```

### Testing
```bash
npm test
```

## API Endpoints

### Firestore Collections

#### Goalies Collection (`/goalies`)
- **GET**: Retrieve all goalie profiles
- **POST**: Create a new goalie profile
- **PUT**: Update an existing goalie
- **DELETE**: Remove a goalie profile

#### Games Collection (`/games`)
- **GET**: Retrieve all game records
- **POST**: Create a new game record
- **PUT**: Update an existing game
- **DELETE**: Remove a game record

### Cloud Functions

#### `getGoalieStats`
- **Purpose**: Calculate comprehensive goalie statistics
- **Input**: `{goalieId: string}`
- **Output**: Statistics including save percentage, rebound counts, and averages

#### `getHeatmapData`
- **Purpose**: Generate heatmap visualization data
- **Input**: `{goalieId: string}`
- **Output**: Zone-based rebound analysis with scores and counts

#### `exportData`
- **Purpose**: Export all user data for backup
- **Input**: None (uses authenticated user context)
- **Output**: Complete data export including goalies and games

## Data Models

### Goalie
```typescript
interface Goalie {
  id: string;
  name: string;
  number?: string;
  team?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Game
```typescript
interface Game {
  id: string;
  date: Timestamp;
  opponent: string;
  location: string;
  goalieId: string;
  goalieName: string;
  shots: number;
  goalsAgainst: number;
  rebounds: Rebound[];
  syncStatus: 'not_uploaded' | 'uploading' | 'uploaded';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Rebound
```typescript
interface Rebound {
  id: string;
  category: 'Possession' | 'Corners' | 'Square' | 'Weakside' | 'Goal';
  shotLocation: {
    x: number;
    y: number;
    zone: string;
  };
  timestamp: Timestamp;
}
```

## Security Rules

The Firestore security rules ensure that:
- Users can only access their own data
- Authentication is required for all operations
- Data validation is enforced at the database level

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /goalies/{goalieId} {
      allow read, write: if request.auth != null;
    }
    
    match /games/{gameId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Cloud Functions

### Triggers
- **onGoalieCreated**: Triggered when a new goalie is added
- **onGoalieUpdated**: Triggered when a goalie profile is modified
- **onGoalieDeleted**: Triggered when a goalie is removed (includes cleanup)
- **onGameCreated**: Triggered when a new game is recorded
- **onGameUpdated**: Triggered when game data is modified

### HTTP Functions
- **getGoalieStats**: Calculate and return goalie statistics
- **getHeatmapData**: Generate heatmap visualization data
- **exportData**: Export all user data for backup

## Deployment

### Production Deployment
```bash
firebase deploy
```

### Deploy Specific Services
```bash
# Deploy only functions
firebase deploy --only functions

# Deploy only Firestore rules
firebase deploy --only firestore:rules

# Deploy only hosting
firebase deploy --only hosting
```

## Monitoring

### Firebase Console
- Monitor function executions and performance
- View Firestore usage and queries
- Track authentication events
- Analyze error logs and debugging information

### Logs
```bash
# View function logs
firebase functions:log

# View specific function logs
firebase functions:log --only getGoalieStats
```

## Configuration

### Environment Variables
Set environment variables for Cloud Functions:

```bash
firebase functions:config:set app.api_key="your-api-key"
firebase functions:config:set app.environment="production"
```

### Firestore Indexes
The project includes optimized indexes for common queries:
- Goalie queries by creation date
- Game queries by goalie and date
- Game queries by goalie and sync status

## Troubleshooting

### Common Issues
1. **Authentication Errors**: Ensure Firebase Auth is properly configured
2. **Permission Denied**: Check Firestore security rules
3. **Function Timeouts**: Optimize function performance and increase timeout limits
4. **Quota Exceeded**: Monitor Firebase usage and upgrade plan if needed

### Debug Mode
Enable debug logging in Cloud Functions:

```typescript
import * as functions from 'firebase-functions';
functions.logger.info('Debug information');
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with Firebase emulators
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.
