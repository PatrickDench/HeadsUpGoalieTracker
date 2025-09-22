import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

const db = admin.firestore();

// Types
interface Goalie {
  id: string;
  name: string;
  number?: string;
  team?: string;
  createdAt: admin.firestore.Timestamp;
  updatedAt: admin.firestore.Timestamp;
}

interface Game {
  id: string;
  date: admin.firestore.Timestamp;
  opponent: string;
  location: string;
  goalieId: string;
  goalieName: string;
  shots: number;
  goalsAgainst: number;
  rebounds: Rebound[];
  syncStatus: 'not_uploaded' | 'uploading' | 'uploaded';
  createdAt: admin.firestore.Timestamp;
  updatedAt: admin.firestore.Timestamp;
}

interface Rebound {
  id: string;
  category: 'Possession' | 'Corners' | 'Square' | 'Weakside' | 'Goal';
  shotLocation: {
    x: number;
    y: number;
    zone: string;
  };
  timestamp: admin.firestore.Timestamp;
}

// Cloud Functions

// Triggered when a new goalie is created
export const onGoalieCreated = functions.firestore
  .document('goalies/{goalieId}')
  .onCreate(async (snap, context) => {
    const goalie = snap.data() as Goalie;
    console.log(`New goalie created: ${goalie.name} (${context.params.goalieId})`);
    
    // You can add additional logic here, such as:
    // - Sending welcome notifications
    // - Creating default settings
    // - Logging analytics events
    
    return null;
  });

// Triggered when a goalie is updated
export const onGoalieUpdated = functions.firestore
  .document('goalies/{goalieId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Goalie;
    const after = change.after.data() as Goalie;
    
    console.log(`Goalie updated: ${after.name} (${context.params.goalieId})`);
    
    // You can add logic to track changes, update related documents, etc.
    
    return null;
  });

// Triggered when a goalie is deleted
export const onGoalieDeleted = functions.firestore
  .document('goalies/{goalieId}')
  .onDelete(async (snap, context) => {
    const goalie = snap.data() as Goalie;
    console.log(`Goalie deleted: ${goalie.name} (${context.params.goalieId})`);
    
    // Clean up related data
    try {
      // Delete all games for this goalie
      const gamesSnapshot = await db.collection('games')
        .where('goalieId', '==', context.params.goalieId)
        .get();
      
      const batch = db.batch();
      gamesSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      console.log(`Deleted ${gamesSnapshot.size} games for goalie ${context.params.goalieId}`);
    } catch (error) {
      console.error('Error cleaning up goalie data:', error);
    }
    
    return null;
  });

// Triggered when a new game is created
export const onGameCreated = functions.firestore
  .document('games/{gameId}')
  .onCreate(async (snap, context) => {
    const game = snap.data() as Game;
    console.log(`New game created: ${game.goalieName} vs ${game.opponent} (${context.params.gameId})`);
    
    // You can add logic to:
    // - Send notifications
    // - Update goalie statistics
    // - Log analytics events
    
    return null;
  });

// Triggered when a game is updated
export const onGameUpdated = functions.firestore
  .document('games/{gameId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Game;
    const after = change.after.data() as Game;
    
    console.log(`Game updated: ${after.goalieName} vs ${after.opponent} (${context.params.gameId})`);
    
    // Check if sync status changed to 'uploaded'
    if (before.syncStatus !== 'uploaded' && after.syncStatus === 'uploaded') {
      console.log(`Game ${context.params.gameId} successfully synced`);
      
      // You can add logic to:
      // - Send confirmation notifications
      // - Update analytics
      // - Trigger data processing
    }
    
    return null;
  });

// HTTP function to get goalie statistics
export const getGoalieStats = functions.https.onCall(async (data, context) => {
  // Verify authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  const {goalieId} = data;
  
  if (!goalieId) {
    throw new functions.https.HttpsError('invalid-argument', 'goalieId is required');
  }
  
  try {
    // Get all games for the goalie
    const gamesSnapshot = await db.collection('games')
      .where('goalieId', '==', goalieId)
      .get();
    
    const games = gamesSnapshot.docs.map(doc => doc.data() as Game);
    
    // Calculate statistics
    const totalGames = games.length;
    const totalShots = games.reduce((sum, game) => sum + game.shots, 0);
    const totalGoalsAgainst = games.reduce((sum, game) => sum + game.goalsAgainst, 0);
    const totalRebounds = games.reduce((sum, game) => sum + game.rebounds.length, 0);
    
    const savePercentage = totalShots > 0 ? ((totalShots - totalGoalsAgainst) / totalShots) * 100 : 0;
    
    // Calculate rebound statistics by category
    const reboundStats = {
      Possession: 0,
      Corners: 0,
      Square: 0,
      Weakside: 0,
      Goal: 0,
    };
    
    games.forEach(game => {
      game.rebounds.forEach(rebound => {
        reboundStats[rebound.category]++;
      });
    });
    
    // Calculate average scores
    const categoryScores = {
      Possession: 5,
      Corners: 4,
      Square: 3,
      Weakside: 2,
      Goal: 1,
    };
    
    const totalScore = Object.entries(reboundStats).reduce((sum, [category, count]) => {
      return sum + (count * categoryScores[category as keyof typeof categoryScores]);
    }, 0);
    
    const averageScore = totalRebounds > 0 ? totalScore / totalRebounds : 0;
    
    return {
      goalieId,
      totalGames,
      totalShots,
      totalGoalsAgainst,
      totalRebounds,
      savePercentage: Math.round(savePercentage * 100) / 100,
      reboundStats,
      averageScore: Math.round(averageScore * 100) / 100,
    };
  } catch (error) {
    console.error('Error getting goalie stats:', error);
    throw new functions.https.HttpsError('internal', 'Failed to get goalie statistics');
  }
});

// HTTP function to get heatmap data
export const getHeatmapData = functions.https.onCall(async (data, context) => {
  // Verify authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  const {goalieId} = data;
  
  if (!goalieId) {
    throw new functions.https.HttpsError('invalid-argument', 'goalieId is required');
  }
  
  try {
    // Get all games for the goalie
    const gamesSnapshot = await db.collection('games')
      .where('goalieId', '==', goalieId)
      .get();
    
    const games = gamesSnapshot.docs.map(doc => doc.data() as Game);
    
    // Calculate heatmap data by zone
    const zones: {[zone: string]: {count: number; totalScore: number; averageScore: number}} = {};
    
    const categoryScores = {
      Possession: 5,
      Corners: 4,
      Square: 3,
      Weakside: 2,
      Goal: 1,
    };
    
    games.forEach(game => {
      game.rebounds.forEach(rebound => {
        const zone = rebound.shotLocation.zone;
        const score = categoryScores[rebound.category];
        
        if (!zones[zone]) {
          zones[zone] = {count: 0, totalScore: 0, averageScore: 0};
        }
        
        zones[zone].count += 1;
        zones[zone].totalScore += score;
        zones[zone].averageScore = zones[zone].totalScore / zones[zone].count;
      });
    });
    
    return {
      goalieId,
      zones,
    };
  } catch (error) {
    console.error('Error getting heatmap data:', error);
    throw new functions.https.HttpsError('internal', 'Failed to get heatmap data');
  }
});

// HTTP function to export data
export const exportData = functions.https.onCall(async (data, context) => {
  // Verify authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  try {
    const userId = context.auth.uid;
    
    // Get all goalies and games for the user
    const [goaliesSnapshot, gamesSnapshot] = await Promise.all([
      db.collection('goalies').get(),
      db.collection('games').get(),
    ]);
    
    const goalies = goaliesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    const games = gamesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    return {
      goalies,
      games,
      exportDate: admin.firestore.Timestamp.now(),
      userId,
    };
  } catch (error) {
    console.error('Error exporting data:', error);
    throw new functions.https.HttpsError('internal', 'Failed to export data');
  }
});
