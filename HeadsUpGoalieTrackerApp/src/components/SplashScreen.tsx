import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';

const {width, height} = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({onFinish}) => {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);
  const slideAnim = new Animated.Value(50);

  useEffect(() => {
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-finish after 3 seconds
    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Background gradient effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Main content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              {scale: scaleAnim},
              {translateY: slideAnim},
            ],
          },
        ]}>
        
        {/* Hockey puck icon */}
        <View style={styles.iconContainer}>
          <View style={styles.puckContainer}>
            {/* Blue hockey puck */}
            <View style={styles.puck} />
            
            {/* Reddish-orange arc (goalie barrier) */}
            <View style={styles.goalieArc} />
            
            {/* Motion trail pixels */}
            <View style={styles.motionTrail}>
              <View style={[styles.pixel, styles.pixel1]} />
              <View style={[styles.pixel, styles.pixel2]} />
              <View style={[styles.pixel, styles.pixel3]} />
              <View style={[styles.pixel, styles.pixel4]} />
              <View style={[styles.pixel, styles.pixel5]} />
            </View>
          </View>
        </View>

        {/* App title */}
        <Text style={styles.appTitle}>Heads Up</Text>
        <Text style={styles.appSubtitle}>Goalie Tracker</Text>
        
        {/* Tagline */}
        <Text style={styles.tagline}>
          Track. Analyze. Improve.
        </Text>
      </Animated.View>

      {/* Loading indicator */}
      <View style={styles.loadingContainer}>
        <View style={styles.loadingDots}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
    // Add subtle gradient effect
    opacity: 0.9,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: 40,
  },
  puckContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  puck: {
    width: 40,
    height: 20,
    backgroundColor: '#2196F3', // Vibrant blue
    borderRadius: 10,
    position: 'absolute',
    zIndex: 3,
    // Add slight shadow for depth
    shadowColor: '#2196F3',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  goalieArc: {
    width: 80,
    height: 80,
    borderWidth: 8,
    borderColor: '#FF5722', // Reddish-orange
    borderRadius: 40,
    position: 'absolute',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    transform: [{rotate: '-45deg'}],
    zIndex: 2,
  },
  motionTrail: {
    position: 'absolute',
    left: -30,
    top: 10,
    zIndex: 1,
  },
  pixel: {
    backgroundColor: '#FF5722',
    position: 'absolute',
  },
  pixel1: {
    width: 8,
    height: 8,
    left: 0,
    top: 0,
  },
  pixel2: {
    width: 6,
    height: 6,
    left: 12,
    top: 8,
  },
  pixel3: {
    width: 4,
    height: 4,
    left: 20,
    top: 16,
  },
  pixel4: {
    width: 3,
    height: 3,
    left: 26,
    top: 20,
  },
  pixel5: {
    width: 2,
    height: 2,
    left: 30,
    top: 22,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
    textAlign: 'center',
  },
  appSubtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FF5722',
    marginBottom: 20,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 80,
    alignItems: 'center',
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF5722',
    marginHorizontal: 4,
  },
  dot1: {
    opacity: 0.3,
  },
  dot2: {
    opacity: 0.6,
  },
  dot3: {
    opacity: 1,
  },
});

export default SplashScreen;
