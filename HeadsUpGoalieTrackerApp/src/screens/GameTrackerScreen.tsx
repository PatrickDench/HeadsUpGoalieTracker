import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useNavigation} from '@react-navigation/native';

import {Game, Goalie, ReboundCategory, ShotLocation} from '../types';
import {StorageService} from '../services/StorageService';
import {FirebaseService} from '../services/FirebaseService';
import ShotLocationModal from '../components/ShotLocationModal';

const GameTrackerScreen = () => {
  const navigation = useNavigation();
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const [selectedGoalie, setSelectedGoalie] = useState<Goalie | null>(null);
  const [goalies, setGoalies] = useState<Goalie[]>([]);
  const [showShotLocationModal, setShowShotLocationModal] = useState(false);
  const [selectedReboundCategory, setSelectedReboundCategory] = useState<ReboundCategory | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    loadData();
    checkConnection();
  }, []);

  const loadData = async () => {
    try {
      const [goaliesData, gameData] = await Promise.all([
        StorageService.getGoalies(),
        StorageService.getCurrentGame(),
      ]);
      
      setGoalies(goaliesData);
      
      if (gameData) {
        setCurrentGame(gameData);
        const goalie = goaliesData.find(g => g.id === gameData.goalieId);
        setSelectedGoalie(goalie || null);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load game data');
    }
  };

  const checkConnection = async () => {
    const connected = await FirebaseService.isConnected();
    setIsConnected(connected);
  };

  const startNewGame = () => {
    if (goalies.length === 0) {
      Alert.alert(
        'No Goalies',
        'Please add at least one goalie before starting a game.',
        [{text: 'OK', onPress: () => navigation.navigate('Goalies' as never)}]
      );
      return;
    }

    Alert.alert(
      'Start New Game',
      'This will end the current game (if any) and start a new one. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Start Game', onPress: () => showGoalieSelection()},
      ]
    );
  };

  const showGoalieSelection = () => {
    const goalieOptions = goalies.map(goalie => ({
      text: `${goalie.name}${goalie.number ? ` (#${goalie.number})` : ''}`,
      onPress: () => createNewGame(goalie),
    }));

    Alert.alert('Select Goalie', 'Choose which goalie to track:', [
      ...goalieOptions,
      {text: 'Cancel', style: 'cancel'},
    ]);
  };

  const createNewGame = async (goalie: Goalie) => {
    try {
      const newGame: Game = {
        id: Date.now().toString(),
        date: new Date(),
        opponent: '',
        location: '',
        goalieId: goalie.id,
        goalieName: goalie.name,
        shots: 0,
        goalsAgainst: 0,
        rebounds: [],
        syncStatus: 'not_uploaded',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await StorageService.saveCurrentGame(newGame);
      setCurrentGame(newGame);
      setSelectedGoalie(goalie);
    } catch (error) {
      console.error('Error creating new game:', error);
      Alert.alert('Error', 'Failed to start new game');
    }
  };

  const updateGame = async (updates: Partial<Game>) => {
    if (!currentGame) return;

    try {
      const updatedGame = {
        ...currentGame,
        ...updates,
        updatedAt: new Date(),
      };

      await StorageService.saveCurrentGame(updatedGame);
      setCurrentGame(updatedGame);
    } catch (error) {
      console.error('Error updating game:', error);
      Alert.alert('Error', 'Failed to update game');
    }
  };

  const addShot = () => {
    updateGame({shots: currentGame!.shots + 1});
  };

  const addGoal = () => {
    updateGame({goalsAgainst: currentGame!.goalsAgainst + 1});
  };

  const handleReboundCategory = (category: ReboundCategory) => {
    setSelectedReboundCategory(category);
    setShowShotLocationModal(true);
  };

  const handleShotLocationSelected = (shotLocation: ShotLocation) => {
    if (!currentGame || !selectedReboundCategory) return;

    const newRebound = {
      id: Date.now().toString(),
      category: selectedReboundCategory,
      shotLocation,
      timestamp: new Date(),
    };

    const updatedRebounds = [...currentGame.rebounds, newRebound];
    updateGame({rebounds: updatedRebounds});
    
    setShowShotLocationModal(false);
    setSelectedReboundCategory(null);
  };

  const endGame = () => {
    if (!currentGame) return;

    Alert.alert(
      'End Game',
      'Are you sure you want to end this game? You can still sync it later.',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'End Game', onPress: () => finishGame()},
      ]
    );
  };

  const finishGame = async () => {
    if (!currentGame) return;

    try {
      // Save to games history
      await StorageService.saveGame(currentGame);
      
      // Add to sync queue if not uploaded
      if (currentGame.syncStatus === 'not_uploaded') {
        await StorageService.addToSyncQueue(currentGame);
      }
      
      // Clear current game
      await StorageService.clearCurrentGame();
      setCurrentGame(null);
      setSelectedGoalie(null);
    } catch (error) {
      console.error('Error finishing game:', error);
      Alert.alert('Error', 'Failed to end game');
    }
  };

  const syncGame = async () => {
    if (!currentGame || !isConnected) return;

    try {
      updateGame({syncStatus: 'uploading'});
      await FirebaseService.syncGame(currentGame);
      await StorageService.saveCurrentGame(currentGame);
      await StorageService.removeFromSyncQueue(currentGame.id);
      Alert.alert('Success', 'Game synced successfully!');
    } catch (error) {
      console.error('Error syncing game:', error);
      updateGame({syncStatus: 'not_uploaded'});
      Alert.alert('Error', 'Failed to sync game. Please try again.');
    }
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'uploaded': return '#4CAF50';
      case 'uploading': return '#FF9800';
      case 'not_uploaded': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getSyncStatusText = (status: string) => {
    switch (status) {
      case 'uploaded': return 'Uploaded';
      case 'uploading': return 'Uploading...';
      case 'not_uploaded': return 'Not Uploaded';
      default: return 'Unknown';
    }
  };

  if (!currentGame) {
    return (
      <View style={styles.container}>
        <View style={styles.noGameContainer}>
          <Icon name="sports-hockey" size={80} color="#2196F3" />
          <Text style={styles.noGameTitle}>No Active Game</Text>
          <Text style={styles.noGameSubtitle}>
            Start tracking a goalie's performance
          </Text>
          <TouchableOpacity style={styles.startGameButton} onPress={startNewGame}>
            <Text style={styles.startGameButtonText}>Start New Game</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Game Info Header */}
      <View style={styles.gameInfoContainer}>
        <Text style={styles.goalieName}>{selectedGoalie?.name}</Text>
        <Text style={styles.gameDate}>
          {currentGame.date.toLocaleDateString()}
        </Text>
        <View style={styles.syncStatusContainer}>
          <View 
            style={[
              styles.syncStatusIndicator, 
              {backgroundColor: getSyncStatusColor(currentGame.syncStatus)}
            ]} 
          />
          <Text style={styles.syncStatusText}>
            {getSyncStatusText(currentGame.syncStatus)}
          </Text>
        </View>
      </View>

      {/* Stats Display */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{currentGame.shots}</Text>
          <Text style={styles.statLabel}>Shots</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{currentGame.goalsAgainst}</Text>
          <Text style={styles.statLabel}>Goals Against</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{currentGame.rebounds.length}</Text>
          <Text style={styles.statLabel}>Rebounds</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity style={styles.largeButton} onPress={addShot}>
          <Icon name="add" size={40} color="white" />
          <Text style={styles.largeButtonText}>Shot (+1)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.largeButton, styles.goalButton]} onPress={addGoal}>
          <Icon name="add" size={40} color="white" />
          <Text style={styles.largeButtonText}>Goal Against (+1)</Text>
        </TouchableOpacity>
      </View>

      {/* Rebound Categories */}
      <View style={styles.reboundContainer}>
        <Text style={styles.sectionTitle}>Rebound Categories</Text>
        <View style={styles.reboundButtonsContainer}>
          {(['Possession', 'Corners', 'Square', 'Weakside', 'Goal'] as ReboundCategory[]).map((category) => (
            <TouchableOpacity
              key={category}
              style={styles.reboundButton}
              onPress={() => handleReboundCategory(category)}
            >
              <Text style={styles.reboundButtonText}>{category}</Text>
              <Text style={styles.reboundButtonScore}>
                Score: {category === 'Possession' ? 5 : category === 'Corners' ? 4 : category === 'Square' ? 3 : category === 'Weakside' ? 2 : 1}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Game Controls */}
      <View style={styles.gameControlsContainer}>
        <TouchableOpacity 
          style={[styles.controlButton, styles.syncButton]} 
          onPress={syncGame}
          disabled={!isConnected || currentGame.syncStatus === 'uploading'}
        >
          <Icon name="sync" size={24} color="white" />
          <Text style={styles.controlButtonText}>Sync Game</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, styles.endGameButton]} 
          onPress={endGame}
        >
          <Icon name="stop" size={24} color="white" />
          <Text style={styles.controlButtonText}>End Game</Text>
        </TouchableOpacity>
      </View>

      {/* Shot Location Modal */}
      <ShotLocationModal
        visible={showShotLocationModal}
        onClose={() => {
          setShowShotLocationModal(false);
          setSelectedReboundCategory(null);
        }}
        onLocationSelected={handleShotLocationSelected}
        category={selectedReboundCategory}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  noGameContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noGameTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  noGameSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  startGameButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  startGameButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  gameInfoContainer: {
    backgroundColor: 'white',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  goalieName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  gameDate: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  syncStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncStatusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  syncStatusText: {
    fontSize: 14,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    padding: 20,
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
  },
  largeButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalButton: {
    backgroundColor: '#F44336',
  },
  largeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
  },
  reboundContainer: {
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  reboundButtonsContainer: {
    gap: 10,
  },
  reboundButton: {
    backgroundColor: '#f0f0f0',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  reboundButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  reboundButtonScore: {
    fontSize: 14,
    color: '#666',
  },
  gameControlsContainer: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
    marginBottom: 20,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    gap: 8,
  },
  syncButton: {
    backgroundColor: '#4CAF50',
  },
  endGameButton: {
    backgroundColor: '#FF5722',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameTrackerScreen;
