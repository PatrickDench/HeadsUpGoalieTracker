import React, {useState, useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';

import GameTrackerScreen from './screens/GameTrackerScreen';
import GoalieManagerScreen from './screens/GoalieManagerScreen';
import GameHistoryScreen from './screens/GameHistoryScreen';
import SettingsScreen from './screens/SettingsScreen';
import AddGoalieScreen from './screens/AddGoalieScreen';
import GoalieHeatmapScreen from './screens/GoalieHeatmapScreen';
import SplashScreen from './components/SplashScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const GoalieManagerStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="GoalieManager" 
        component={GoalieManagerScreen}
        options={{title: 'Goalie Manager'}}
      />
      <Stack.Screen 
        name="AddGoalie" 
        component={AddGoalieScreen}
        options={{title: 'Add Goalie'}}
      />
      <Stack.Screen 
        name="GoalieHeatmap" 
        component={GoalieHeatmapScreen}
        options={{title: 'Goalie Heatmap'}}
      />
    </Stack.Navigator>
  );
};

const App = () => {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({route}) => ({
          tabBarIcon: ({focused, color, size}) => {
            let iconName: string;

            if (route.name === 'Game') {
              iconName = 'sports-hockey';
            } else if (route.name === 'Goalies') {
              iconName = 'person';
            } else if (route.name === 'History') {
              iconName = 'history';
            } else if (route.name === 'Settings') {
              iconName = 'settings';
            } else {
              iconName = 'help';
            }

            return <Icon name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#2196F3',
          tabBarInactiveTintColor: 'gray',
        })}>
        <Tab.Screen 
          name="Game" 
          component={GameTrackerScreen}
          options={{title: 'Live Game'}}
        />
        <Tab.Screen 
          name="Goalies" 
          component={GoalieManagerStack}
          options={{title: 'Goalies', headerShown: false}}
        />
        <Tab.Screen 
          name="History" 
          component={GameHistoryScreen}
          options={{title: 'History'}}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{title: 'Settings'}}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default App;
