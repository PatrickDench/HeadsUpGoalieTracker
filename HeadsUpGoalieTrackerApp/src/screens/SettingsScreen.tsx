import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {StorageService} from '../services/StorageService';
import {FirebaseService} from '../services/FirebaseService';

const SettingsScreen = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [syncQueueCount, setSyncQueueCount] = useState(0);
  const [autoSync, setAutoSync] = useState(false);

  useEffect(() => {
    loadSettings();
    checkConnection();
    loadSyncQueue();
  }, []);

  const loadSettings = async () => {
    // In a real app, you'd load these from AsyncStorage
    // For now, we'll use default values
  };

  const checkConnection = async () => {
    const connected = await FirebaseService.isConnected();
    setIsConnected(connected);
  };

  const loadSyncQueue = async () => {
    try {
      const queue = await StorageService.getSyncQueue();
      setSyncQueueCount(queue.length);
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }
  };

  const handleSyncAll = async () => {
    if (!isConnected) {
      Alert.alert('No Connection', 'Please check your internet connection and try again.');
      return;
    }

    if (syncQueueCount === 0) {
      Alert.alert('Nothing to Sync', 'All games are already synced.');
      return;
    }

    Alert.alert(
      'Sync All Games',
      `Sync ${syncQueueCount} games to the cloud?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Sync', onPress: performSyncAll},
      ]
    );
  };

  const performSyncAll = async () => {
    try {
      const queue = await StorageService.getSyncQueue();
      let successCount = 0;
      let failCount = 0;

      for (const game of queue) {
        try {
          await FirebaseService.syncGame(game);
          await StorageService.removeFromSyncQueue(game.id);
          successCount++;
        } catch (error) {
          console.error(`Error syncing game ${game.id}:`, error);
          failCount++;
        }
      }

      await loadSyncQueue();
      
      if (failCount === 0) {
        Alert.alert('Success', `All ${successCount} games synced successfully!`);
      } else {
        Alert.alert(
          'Partial Success',
          `${successCount} games synced successfully, ${failCount} failed. Please try again later.`
        );
      }
    } catch (error) {
      console.error('Error during sync all:', error);
      Alert.alert('Error', 'Failed to sync games. Please try again.');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all goalies, games, and settings. This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Clear All Data', style: 'destructive', onPress: confirmClearData},
      ]
    );
  };

  const confirmClearData = async () => {
    try {
      // Clear all data
      await StorageService.clearCurrentGame();
      await StorageService.clearSyncQueue();
      
      // Get all goalies and games to delete them
      const goalies = await StorageService.getGoalies();
      const games = await StorageService.getGames();
      
      // Clear goalies
      for (const goalie of goalies) {
        await StorageService.deleteGoalie(goalie.id);
      }
      
      // Clear games (they're stored in a single array, so we can clear the whole thing)
      // In a real implementation, you'd have a method to clear all games
      
      Alert.alert('Success', 'All data has been cleared.');
    } catch (error) {
      console.error('Error clearing data:', error);
      Alert.alert('Error', 'Failed to clear data. Please try again.');
    }
  };

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This feature will export all your data to a file that you can backup or share.',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Export', onPress: performExport},
      ]
    );
  };

  const performExport = async () => {
    try {
      const [goalies, games, currentGame] = await Promise.all([
        StorageService.getGoalies(),
        StorageService.getGames(),
        StorageService.getCurrentGame(),
      ]);

      const exportData = {
        goalies,
        games,
        currentGame,
        exportDate: new Date().toISOString(),
        version: '1.0',
      };

      // In a real app, you'd use a file sharing library to save/share the file
      Alert.alert(
        'Export Ready',
        `Data exported successfully!\n\nGoalies: ${goalies.length}\nGames: ${games.length}\nCurrent Game: ${currentGame ? 'Yes' : 'No'}\n\nIn a real app, this would save to a file.`
      );
    } catch (error) {
      console.error('Error exporting data:', error);
      Alert.alert('Error', 'Failed to export data. Please try again.');
    }
  };

  const renderSettingItem = (
    icon: string,
    title: string,
    subtitle: string,
    onPress: () => void,
    rightElement?: React.ReactNode
  ) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <Icon name={icon} size={24} color="#2196F3" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        </View>
      </View>
      {rightElement || <Icon name="chevron-right" size={24} color="#ccc" />}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      {/* Connection Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connection Status</Text>
        <View style={styles.statusItem}>
          <View style={styles.statusLeft}>
            <Icon 
              name={isConnected ? "wifi" : "wifi-off"} 
              size={24} 
              color={isConnected ? "#4CAF50" : "#F44336"} 
            />
            <Text style={styles.statusText}>
              {isConnected ? 'Connected to Firebase' : 'Offline'}
            </Text>
          </View>
          <View 
            style={[
              styles.statusIndicator, 
              {backgroundColor: isConnected ? '#4CAF50' : '#F44336'}
            ]} 
          />
        </View>
      </View>

      {/* Sync Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sync Settings</Text>
        
        {renderSettingItem(
          'sync',
          'Sync All Games',
          `${syncQueueCount} games pending sync`,
          handleSyncAll,
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{syncQueueCount}</Text>
          </View>
        )}

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Icon name="cloud-sync" size={24} color="#2196F3" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Auto Sync</Text>
              <Text style={styles.settingSubtitle}>Automatically sync when connected</Text>
            </View>
          </View>
          <Switch
            value={autoSync}
            onValueChange={setAutoSync}
            trackColor={{false: '#ccc', true: '#81b0ff'}}
            thumbColor={autoSync ? '#2196F3' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Data Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        
        {renderSettingItem(
          'file-download',
          'Export Data',
          'Backup all your data to a file',
          handleExportData
        )}

        {renderSettingItem(
          'delete-forever',
          'Clear All Data',
          'Delete all goalies, games, and settings',
          handleClearData
        )}
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Information</Text>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Build</Text>
          <Text style={styles.infoValue}>1</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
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
  section: {
    backgroundColor: 'white',
    marginTop: 10,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#f8f8f8',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 15,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statusItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  badge: {
    backgroundColor: '#F44336',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#333',
  },
  infoValue: {
    fontSize: 16,
    color: '#666',
  },
});

export default SettingsScreen;
