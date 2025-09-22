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
import {useNavigation} from '@react-navigation/native';

import {Goalie} from '../types';
import {StorageService} from '../services/StorageService';

const GoalieManagerScreen = () => {
  const navigation = useNavigation();
  const [goalies, setGoalies] = useState<Goalie[]>([]);

  useEffect(() => {
    loadGoalies();
  }, []);

  const loadGoalies = async () => {
    try {
      const goaliesData = await StorageService.getGoalies();
      setGoalies(goaliesData);
    } catch (error) {
      console.error('Error loading goalies:', error);
      Alert.alert('Error', 'Failed to load goalies');
    }
  };

  const deleteGoalie = (goalie: Goalie) => {
    Alert.alert(
      'Delete Goalie',
      `Are you sure you want to delete ${goalie.name}? This action cannot be undone.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDeleteGoalie(goalie.id),
        },
      ]
    );
  };

  const confirmDeleteGoalie = async (goalieId: string) => {
    try {
      await StorageService.deleteGoalie(goalieId);
      await loadGoalies();
      Alert.alert('Success', 'Goalie deleted successfully');
    } catch (error) {
      console.error('Error deleting goalie:', error);
      Alert.alert('Error', 'Failed to delete goalie');
    }
  };

  const viewHeatmap = (goalie: Goalie) => {
    navigation.navigate('GoalieHeatmap' as never, {goalie} as never);
  };

  const renderGoalieItem = ({item}: {item: Goalie}) => (
    <View style={styles.goalieItem}>
      <View style={styles.goalieInfo}>
        <Text style={styles.goalieName}>{item.name}</Text>
        {item.number && (
          <Text style={styles.goalieNumber}>#{item.number}</Text>
        )}
        {item.team && (
          <Text style={styles.goalieTeam}>{item.team}</Text>
        )}
        <Text style={styles.goalieDate}>
          Added: {item.createdAt.toLocaleDateString()}
        </Text>
      </View>
      
      <View style={styles.goalieActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => viewHeatmap(item)}
        >
          <Icon name="show-chart" size={24} color="#2196F3" />
          <Text style={styles.actionButtonText}>Heatmap</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteGoalie(item)}
        >
          <Icon name="delete" size={24} color="#F44336" />
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
            Delete
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="person-add" size={80} color="#ccc" />
      <Text style={styles.emptyStateTitle}>No Goalies Added</Text>
      <Text style={styles.emptyStateSubtitle}>
        Add your first goalie to start tracking their performance
      </Text>
      <TouchableOpacity
        style={styles.addFirstGoalieButton}
        onPress={() => navigation.navigate('AddGoalie' as never)}
      >
        <Text style={styles.addFirstGoalieButtonText}>Add First Goalie</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Goalie Manager</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddGoalie' as never)}
        >
          <Icon name="add" size={24} color="white" />
          <Text style={styles.addButtonText}>Add Goalie</Text>
        </TouchableOpacity>
      </View>

      {goalies.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={goalies}
          keyExtractor={(item) => item.id}
          renderItem={renderGoalieItem}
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 5,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 10,
  },
  goalieItem: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  goalieInfo: {
    flex: 1,
  },
  goalieName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  goalieNumber: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '600',
    marginBottom: 2,
  },
  goalieTeam: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  goalieDate: {
    fontSize: 12,
    color: '#999',
  },
  goalieActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
    minWidth: 70,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 4,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#ffebee',
  },
  deleteButtonText: {
    color: '#F44336',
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
    marginBottom: 30,
    lineHeight: 24,
  },
  addFirstGoalieButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  addFirstGoalieButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default GoalieManagerScreen;
