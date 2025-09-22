import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {Goalie, Game, HeatmapData, ReboundCategory} from '../types';
import {StorageService} from '../services/StorageService';

const {width: screenWidth} = Dimensions.get('window');

const GoalieHeatmapScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {goalie}: {goalie: Goalie} = route.params as any;
  
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHeatmapData();
  }, [goalie.id]);

  const loadHeatmapData = async () => {
    try {
      setIsLoading(true);
      const allGames = await StorageService.getGames();
      const goalieGames = allGames.filter(game => game.goalieId === goalie.id);
      
      setGames(goalieGames);
      
      // Calculate heatmap data
      const heatmap = calculateHeatmapData(goalieGames);
      setHeatmapData(heatmap);
    } catch (error) {
      console.error('Error loading heatmap data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateHeatmapData = (goalieGames: Game[]): HeatmapData => {
    const zones: {[zone: string]: {count: number; totalScore: number; averageScore: number}} = {};
    
    goalieGames.forEach(game => {
      game.rebounds.forEach(rebound => {
        const zone = rebound.shotLocation.zone;
        const score = getCategoryScore(rebound.category);
        
        if (!zones[zone]) {
          zones[zone] = {count: 0, totalScore: 0, averageScore: 0};
        }
        
        zones[zone].count += 1;
        zones[zone].totalScore += score;
        zones[zone].averageScore = zones[zone].totalScore / zones[zone].count;
      });
    });

    return {
      goalieId: goalie.id,
      zones,
    };
  };

  const getCategoryScore = (category: ReboundCategory): number => {
    const scores = {
      'Possession': 5,
      'Corners': 4,
      'Square': 3,
      'Weakside': 2,
      'Goal': 1,
    };
    return scores[category];
  };

  const getHeatColor = (averageScore: number): string => {
    // Convert average score (1-5) to heat map color
    if (averageScore >= 4.5) return '#F44336'; // Red - worst
    if (averageScore >= 3.5) return '#FF9800'; // Orange
    if (averageScore >= 2.5) return '#FFC107'; // Yellow
    if (averageScore >= 1.5) return '#8BC34A'; // Light Green
    return '#4CAF50'; // Green - best
  };

  const getHeatIntensity = (count: number, maxCount: number): number => {
    return Math.min(count / Math.max(maxCount, 1), 1);
  };

  const getTotalRebounds = (): number => {
    return games.reduce((total, game) => total + game.rebounds.length, 0);
  };

  const getAverageScore = (): number => {
    const totalScore = games.reduce((total, game) => {
      return total + game.rebounds.reduce((gameTotal, rebound) => {
        return gameTotal + getCategoryScore(rebound.category);
      }, 0);
    }, 0);
    
    const totalRebounds = getTotalRebounds();
    return totalRebounds > 0 ? totalScore / totalRebounds : 0;
  };

  const getMaxCount = (): number => {
    if (!heatmapData) return 1;
    return Math.max(...Object.values(heatmapData.zones).map(zone => zone.count));
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading heatmap data...</Text>
      </View>
    );
  }

  if (games.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{goalie.name} - Heatmap</Text>
          <View style={{width: 24}} />
        </View>
        
        <View style={styles.emptyState}>
          <Icon name="show-chart" size={80} color="#ccc" />
          <Text style={styles.emptyStateTitle}>No Data Available</Text>
          <Text style={styles.emptyStateSubtitle}>
            This goalie hasn't played any games yet. Start tracking games to see their heatmap.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{goalie.name} - Heatmap</Text>
        <View style={{width: 24}} />
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{games.length}</Text>
          <Text style={styles.summaryLabel}>Games</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{getTotalRebounds()}</Text>
          <Text style={styles.summaryLabel}>Total Rebounds</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{getAverageScore().toFixed(1)}</Text>
          <Text style={styles.summaryLabel}>Avg Score</Text>
        </View>
      </View>

      {/* Heatmap Legend */}
      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Heat Map Legend</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, {backgroundColor: '#F44336'}]} />
            <Text style={styles.legendText}>Worst (4.5-5.0)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, {backgroundColor: '#FF9800'}]} />
            <Text style={styles.legendText}>Poor (3.5-4.4)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, {backgroundColor: '#FFC107'}]} />
            <Text style={styles.legendText}>Average (2.5-3.4)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, {backgroundColor: '#8BC34A'}]} />
            <Text style={styles.legendText}>Good (1.5-2.4)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, {backgroundColor: '#4CAF50'}]} />
            <Text style={styles.legendText}>Best (1.0-1.4)</Text>
          </View>
        </View>
      </View>

      {/* Goalie Heatmap Visualization */}
      <View style={styles.heatmapContainer}>
        <Text style={styles.heatmapTitle}>Rebound Heat Map</Text>
        <View style={styles.goalieImageContainer}>
          {/* Placeholder for goalie image with heat zones */}
          <View style={styles.goalieImagePlaceholder}>
            <Text style={styles.placeholderText}>Goalie Heat Map</Text>
            <Text style={styles.placeholderSubtext}>
              Red zones indicate areas with the worst rebound scores
            </Text>
          </View>
          
          {/* Overlay heat zones */}
          {heatmapData && Object.entries(heatmapData.zones).map(([zone, data]) => {
            const color = getHeatColor(data.averageScore);
            const intensity = getHeatIntensity(data.count, getMaxCount());
            
            return (
              <View
                key={zone}
                style={[
                  styles.heatZone,
                  {
                    backgroundColor: color,
                    opacity: 0.3 + (intensity * 0.7),
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      {/* Zone Breakdown */}
      <View style={styles.zonesContainer}>
        <Text style={styles.zonesTitle}>Zone Breakdown</Text>
        {heatmapData && Object.entries(heatmapData.zones)
          .sort(([,a], [,b]) => b.averageScore - a.averageScore)
          .map(([zone, data]) => (
            <View key={zone} style={styles.zoneItem}>
              <View style={styles.zoneInfo}>
                <Text style={styles.zoneName}>{zone}</Text>
                <Text style={styles.zoneStats}>
                  {data.count} rebounds • Avg Score: {data.averageScore.toFixed(1)}
                </Text>
              </View>
              <View
                style={[
                  styles.zoneIndicator,
                  {backgroundColor: getHeatColor(data.averageScore)},
                ]}
              />
            </View>
          ))}
      </View>
    </ScrollView>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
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
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    padding: 20,
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  legendContainer: {
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    padding: 20,
  },
  legendTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  heatmapContainer: {
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  heatmapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  goalieImageContainer: {
    position: 'relative',
    width: screenWidth - 80,
    height: (screenWidth - 80) * 1.2,
  },
  goalieImagePlaceholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  placeholderSubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  heatZone: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  zonesContainer: {
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  zonesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  zoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  zoneInfo: {
    flex: 1,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  zoneStats: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  zoneIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});

export default GoalieHeatmapScreen;
