import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import {ReboundCategory, ShotLocation} from '../types';

interface ShotLocationModalProps {
  visible: boolean;
  onClose: () => void;
  onLocationSelected: (location: ShotLocation) => void;
  category: ReboundCategory | null;
}

const {width: screenWidth} = Dimensions.get('window');

const ShotLocationModal: React.FC<ShotLocationModalProps> = ({
  visible,
  onClose,
  onLocationSelected,
  category,
}) => {
  const [selectedLocation, setSelectedLocation] = useState<{x: number; y: number} | null>(null);

  const handleImagePress = (event: any) => {
    const {locationX, locationY} = event.nativeEvent;
    const imageWidth = screenWidth - 80; // Account for modal padding
    const imageHeight = imageWidth * 1.2; // Maintain aspect ratio
    
    const x = locationX / imageWidth;
    const y = locationY / imageHeight;
    
    setSelectedLocation({x, y});
  };

  const confirmSelection = () => {
    if (selectedLocation) {
      const zone = getZoneFromLocation(selectedLocation.x, selectedLocation.y);
      onLocationSelected({
        x: selectedLocation.x,
        y: selectedLocation.y,
        zone,
      });
      setSelectedLocation(null);
    }
  };

  const getZoneFromLocation = (x: number, y: number): string => {
    // Define zones based on goalie image layout
    if (y < 0.15) {
      return 'Helmet';
    } else if (y < 0.35) {
      if (x < 0.3) return 'Left Shoulder';
      if (x > 0.7) return 'Right Shoulder';
      return 'Chest';
    } else if (y < 0.6) {
      if (x < 0.25) return 'Left Arm';
      if (x > 0.75) return 'Right Arm';
      return 'Torso';
    } else if (y < 0.8) {
      if (x < 0.2) return 'Left Hip';
      if (x > 0.8) return 'Right Hip';
      return 'Groin';
    } else {
      if (x < 0.3) return 'Left Leg Pad';
      if (x > 0.7) return 'Right Leg Pad';
      return 'Five Hole';
    }
  };

  const getCategoryColor = (category: ReboundCategory | null): string => {
    switch (category) {
      case 'Possession': return '#4CAF50';
      case 'Corners': return '#FF9800';
      case 'Square': return '#FFC107';
      case 'Weakside': return '#FF5722';
      case 'Goal': return '#F44336';
      default: return '#2196F3';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Shot Location</Text>
            {category && (
              <View style={[styles.categoryBadge, {backgroundColor: getCategoryColor(category)}]}>
                <Text style={styles.categoryText}>{category}</Text>
              </View>
            )}
          </View>

          <View style={styles.imageContainer}>
            <TouchableOpacity
              style={styles.goalieImageContainer}
              onPress={handleImagePress}
              activeOpacity={0.8}
            >
              {/* Placeholder for goalie image - in real app, this would be the actual image */}
              <View style={styles.goalieImagePlaceholder}>
                <Text style={styles.placeholderText}>Goalie Image</Text>
                <Text style={styles.placeholderSubtext}>Tap to select location</Text>
              </View>
              
              {selectedLocation && (
                <View
                  style={[
                    styles.selectionIndicator,
                    {
                      left: selectedLocation.x * (screenWidth - 80),
                      top: selectedLocation.y * (screenWidth - 80) * 1.2,
                    },
                  ]}
                />
              )}
            </TouchableOpacity>
          </View>

          {selectedLocation && (
            <View style={styles.selectionInfo}>
              <Text style={styles.selectionText}>
                Zone: {getZoneFromLocation(selectedLocation.x, selectedLocation.y)}
              </Text>
              <Text style={styles.coordinatesText}>
                Position: ({Math.round(selectedLocation.x * 100)}%, {Math.round(selectedLocation.y * 100)}%)
              </Text>
            </View>
          )}

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.confirmButton,
                {backgroundColor: getCategoryColor(category)},
                !selectedLocation && styles.disabledButton,
              ]}
              onPress={confirmSelection}
              disabled={!selectedLocation}
            >
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    width: screenWidth - 40,
    maxHeight: '80%',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  categoryBadge: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  categoryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  goalieImageContainer: {
    position: 'relative',
  },
  goalieImagePlaceholder: {
    width: screenWidth - 80,
    height: (screenWidth - 80) * 1.2,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#999',
  },
  selectionIndicator: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F44336',
    borderWidth: 3,
    borderColor: 'white',
    transform: [{translateX: -10}, {translateY: -10}],
  },
  selectionInfo: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  selectionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  coordinatesText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
});

export default ShotLocationModal;
