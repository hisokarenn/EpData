import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Importação das telas principais que farão parte das abas
import HomeScreen from '../screens/Home/Home.screen.jsx';
import CalculadoraScreen from '../screens/Calculadora/Calculadora.screen.jsx';
import ChatbotScreen from '../screens/Chatbot/Chatbot.screen.jsx';

import { Text, View } from 'react-native';
const ChatbotDummy = () => <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Assistente de IA em construção</Text></View>;

const Tab = createBottomTabNavigator();

const AppTabs = () => {

  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: '#D8F3DC',
        tabBarStyle: {
          backgroundColor: '#4A9F43',
          borderTopWidth: 0,
          height: 60 + (insets.bottom > 0 ? insets.bottom - 10 : 0),
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'Poppins-SemiBold',
          fontSize: 11,
        },
      }}
    >
      <Tab.Screen
        name="Calculadora"
        component={CalculadoraScreen}
        options={{
          tabBarLabel: 'Análise',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="google-analytics" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Feather name="home" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="AssistenteTab"
        component={ChatbotScreen}
        options={{
          tabBarLabel: 'Assistente',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="robot-outline" size={size} color={color} />
          ),
        }}
      />

    </Tab.Navigator>
  );
};

export default AppTabs;