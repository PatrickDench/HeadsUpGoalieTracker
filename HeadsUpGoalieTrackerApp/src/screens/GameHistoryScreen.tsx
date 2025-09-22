import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {Game, Goalie} from '../types';
import {StorageService} from '../services/StorageService';

const GameHistoryScreen = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [goalies, setGoalies] = useState<Goalie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [gamesData, goaliesData] = await Promise.all([
        StorageService.getGames(),
        StorageService.getGoalies(),
      ]);
      
      // Sort games by date (newest first)
      const sortedGames = gamesData.sort((a, b) => b.date.getTime() - a.date.getTime());
      setGames(sortedGames);
      setGoalies(goaliesData);
    } catch (error) {
      console.error('Error loading game history:', error);
      Alert.alert('Error', 'Failed to load game history');
    } finally {
      setIsLoading(false);
    }
  };

  const getGoalieName = (goalieId: string): string => {
    const goalie = goalies.find(g => g.id === goalieId);
    return goalie ? goalie.name : 'Unknown Goalie';
  };

  const getSyncStatusColor = (status: string): string => {
    switch (status) {
      case 'uploaded': return '#4CAF50';
      case 'uploading': return '#FF9800';
      case 'not_uploaded': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getSyncStatusIcon = (status: string): string => {
    switch (status) {
      case 'uploaded': return 'cloud-done';
      case 'uploading': return 'cloud-sync';
      case 'not_uploaded': return 'cloud-off';
      default: return 'help';
    }
  };

  const deleteGame = (game: Game) => {
    Alert.alert(
      'Delete Game',
      `Are you sure you want to delete this game from ${game.date.toLocaleDateString()}? This action cannot be undone.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDeleteGame(game.id),
        },
      ]
    );
  };

  const confirmDeleteGame = async (gameId: string) => {
    try {
      // Remove from games list
      const updatedGames = games.filter(g => g.id !== gameId);
      setGames(updatedGames);
      
      // Remove from sync queue if present
      await StorageService.removeFromSyncQueue(gameId);
      
      Alert.alert('Success', 'Game deleted successfully');
    } catch (error) {
      console.error('Error deleting game:', error);
      Alert.alert('Error', 'Failed to delete game');
    }
  };

  const renderGameItem = ({item}: {item: Game}) => (
    <View style={styles.gameItem}>
      <View style={styles.gameHeader}>
        <View style={styles.gameInfo}>
          <Text style={styles.goalieName}>{getGoalieName(item.goalieId)}</Text>
          <Text style={styles.gameDate}>{item.date.toLocaleDateString()}</Text>
          {item.opponent && (
            <Text style={styles.opponent}>vs {item.opponent}</Text>
          )}
          {item.location && (
            <Text style={styles.location}>@ {item.location}</Text>
          )}
        </View>
        
        <View style={styles.syncStatus}>
          <Icon
            name={getSyncStatusIcon(item.syncStatus)}
            size={20}
            color={getSyncStatusColor(item.syncStatus)}
          />
        </View>
      </View>
      
      <View style={styles.gameStats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.shots}</Text>
          <Text style={styles.statLabel}>Shots</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.goalsAgainst}</Text>
          <Text style={styles.statLabel}>Goals Against</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.rebounds.length}</Text>
          <Text style={styles.statLabel}>Rebounds</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {item.shots > 0 ? ((item.shots - item.goalsAgainst) / item.shots * 100).toFixed(1) : '0.0'}%
          </Text>
          <Text style={styles.statLabel}>Save %</Text>
        </View>
      </View>
      
      <View style={styles.gameActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteGame(item)}
        >
          <Icon name="delete" size={20} color="#F44336" />
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="history" size={80} color="#ccc" />
      <Text style={styles.emptyStateTitle}>No Games Played</Text>
      <Text style={styles.emptyStateSubtitle}>
        Start tracking games to see your history here
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading game history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Game History</Text>
        <Text style={styles.gameCount}>{games.length} games</Text>
      </View>

      {games.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={games}
          keyExtractor={(item) => item.id}
          renderItem={renderGameItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  gameCount: {
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    padding: 10,
  },
  gameItem: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  gameInfo: {
    flex: 1,
  },
  goalieName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  gameDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  opponent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  location: {
    fontSize: 14,
    color: '#666',
  },
  syncStatus: {
    padding: 5,
  },
  gameStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
    paddingVertical: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  gameActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 6,
    gap: 5,
  },
  deleteButton: {
    backgroundColor: '#ffebee',
  },
  deleteButtonText: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default GameHistoryScreen;
