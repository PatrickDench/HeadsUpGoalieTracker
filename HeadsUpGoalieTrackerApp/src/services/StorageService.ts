import AsyncStorage from '@react-native-async-storage/async-storage';
import {Goalie, Game, Rebound} from '../types';

const STORAGE_KEYS = {
  GOALIES: 'goalies',
  GAMES: 'games',
  CURRENT_GAME: 'current_game',
  SYNC_QUEUE: 'sync_queue',
};

export class StorageService {
  // Goalie Management
  static async getGoalies(): Promise<Goalie[]> {
    try {
      const goaliesJson = await AsyncStorage.getItem(STORAGE_KEYS.GOALIES);
      return goaliesJson ? JSON.parse(goaliesJson) : [];
    } catch (error) {
      console.error('Error getting goalies:', error);
      return [];
    }
  }

  static async saveGoalie(goalie: Goalie): Promise<void> {
    try {
      const goalies = await this.getGoalies();
      const existingIndex = goalies.findIndex(g => g.id === goalie.id);
      
      if (existingIndex >= 0) {
        goalies[existingIndex] = goalie;
      } else {
        goalies.push(goalie);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.GOALIES, JSON.stringify(goalies));
    } catch (error) {
      console.error('Error saving goalie:', error);
      throw error;
    }
  }

  static async deleteGoalie(goalieId: string): Promise<void> {
    try {
      const goalies = await this.getGoalies();
      const filteredGoalies = goalies.filter(g => g.id !== goalieId);
      await AsyncStorage.setItem(STORAGE_KEYS.GOALIES, JSON.stringify(filteredGoalies));
    } catch (error) {
      console.error('Error deleting goalie:', error);
      throw error;
    }
  }

  // Game Management
  static async getCurrentGame(): Promise<Game | null> {
    try {
      const gameJson = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_GAME);
      return gameJson ? JSON.parse(gameJson) : null;
    } catch (error) {
      console.error('Error getting current game:', error);
      return null;
    }
  }

  static async saveCurrentGame(game: Game): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_GAME, JSON.stringify(game));
    } catch (error) {
      console.error('Error saving current game:', error);
      throw error;
    }
  }

  static async clearCurrentGame(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_GAME);
    } catch (error) {
      console.error('Error clearing current game:', error);
      throw error;
    }
  }

  static async getGames(): Promise<Game[]> {
    try {
      const gamesJson = await AsyncStorage.getItem(STORAGE_KEYS.GAMES);
      return gamesJson ? JSON.parse(gamesJson) : [];
    } catch (error) {
      console.error('Error getting games:', error);
      return [];
    }
  }

  static async saveGame(game: Game): Promise<void> {
    try {
      const games = await this.getGames();
      const existingIndex = games.findIndex(g => g.id === game.id);
      
      if (existingIndex >= 0) {
        games[existingIndex] = game;
      } else {
        games.push(game);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
    } catch (error) {
      console.error('Error saving game:', error);
      throw error;
    }
  }

  // Sync Management
  static async getSyncQueue(): Promise<Game[]> {
    try {
      const queueJson = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return queueJson ? JSON.parse(queueJson) : [];
    } catch (error) {
      console.error('Error getting sync queue:', error);
      return [];
    }
  }

  static async addToSyncQueue(game: Game): Promise<void> {
    try {
      const queue = await this.getSyncQueue();
      const existingIndex = queue.findIndex(g => g.id === game.id);
      
      if (existingIndex >= 0) {
        queue[existingIndex] = game;
      } else {
        queue.push(game);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('Error adding to sync queue:', error);
      throw error;
    }
  }

  static async removeFromSyncQueue(gameId: string): Promise<void> {
    try {
      const queue = await this.getSyncQueue();
      const filteredQueue = queue.filter(g => g.id !== gameId);
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(filteredQueue));
    } catch (error) {
      console.error('Error removing from sync queue:', error);
      throw error;
    }
  }

  static async clearSyncQueue(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SYNC_QUEUE);
    } catch (error) {
      console.error('Error clearing sync queue:', error);
      throw error;
    }
  }
}
