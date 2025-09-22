import firestore from '@react-native-firebase/firestore';
import {Goalie, Game} from '../types';

export class FirebaseService {
  private static goaliesCollection = firestore().collection('goalies');
  private static gamesCollection = firestore().collection('games');

  // Goalie Management
  static async saveGoalie(goalie: Goalie): Promise<void> {
    try {
      await this.goaliesCollection.doc(goalie.id).set({
        ...goalie,
        createdAt: firestore.Timestamp.fromDate(goalie.createdAt),
        updatedAt: firestore.Timestamp.fromDate(goalie.updatedAt),
      });
    } catch (error) {
      console.error('Error saving goalie to Firebase:', error);
      throw error;
    }
  }

  static async getGoalies(): Promise<Goalie[]> {
    try {
      const snapshot = await this.goaliesCollection.get();
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Goalie;
      });
    } catch (error) {
      console.error('Error getting goalies from Firebase:', error);
      throw error;
    }
  }

  static async deleteGoalie(goalieId: string): Promise<void> {
    try {
      await this.goaliesCollection.doc(goalieId).delete();
    } catch (error) {
      console.error('Error deleting goalie from Firebase:', error);
      throw error;
    }
  }

  // Game Management
  static async saveGame(game: Game): Promise<void> {
    try {
      await this.gamesCollection.doc(game.id).set({
        ...game,
        date: firestore.Timestamp.fromDate(game.date),
        createdAt: firestore.Timestamp.fromDate(game.createdAt),
        updatedAt: firestore.Timestamp.fromDate(game.updatedAt),
        rebounds: game.rebounds.map(rebound => ({
          ...rebound,
          timestamp: firestore.Timestamp.fromDate(rebound.timestamp),
        })),
      });
    } catch (error) {
      console.error('Error saving game to Firebase:', error);
      throw error;
    }
  }

  static async getGames(): Promise<Game[]> {
    try {
      const snapshot = await this.gamesCollection.get();
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          date: data.date.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
          rebounds: data.rebounds.map((rebound: any) => ({
            ...rebound,
            timestamp: rebound.timestamp.toDate(),
          })),
        } as Game;
      });
    } catch (error) {
      console.error('Error getting games from Firebase:', error);
      throw error;
    }
  }

  static async getGamesByGoalie(goalieId: string): Promise<Game[]> {
    try {
      const snapshot = await this.gamesCollection
        .where('goalieId', '==', goalieId)
        .get();
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          date: data.date.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
          rebounds: data.rebounds.map((rebound: any) => ({
            ...rebound,
            timestamp: rebound.timestamp.toDate(),
          })),
        } as Game;
      });
    } catch (error) {
      console.error('Error getting games by goalie from Firebase:', error);
      throw error;
    }
  }

  // Sync Management
  static async syncGame(game: Game): Promise<void> {
    try {
      // Update sync status to uploading
      game.syncStatus = 'uploading';
      
      // Save to Firebase
      await this.saveGame(game);
      
      // Update sync status to uploaded
      game.syncStatus = 'uploaded';
      
    } catch (error) {
      // Revert sync status on error
      game.syncStatus = 'not_uploaded';
      console.error('Error syncing game to Firebase:', error);
      throw error;
    }
  }

  // Check network connectivity
  static async isConnected(): Promise<boolean> {
    try {
      // Simple connectivity check by trying to read from Firestore
      await firestore().collection('_test').limit(1).get();
      return true;
    } catch (error) {
      return false;
    }
  }
}
