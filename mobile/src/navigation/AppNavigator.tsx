import { useState } from 'react';

import {
  ActivityIndicator,
  View,
  TouchableOpacity,
  Text,
  Image,
  StyleSheet,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';
import { theme } from '../styles/theme';
import { getImageUrl } from '../services/api';

import Login from '../pages/Login';
import Register from '../pages/Register';
import Feed from '../pages/Feed';
import Explore from '../pages/Explore';
import Albums from '../pages/Albums';
import Profile from '../pages/Profile';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthStack() {
  const [showRegister, setShowRegister] = useState(false);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {showRegister ? (
        <Stack.Screen name="Register">
          {() => (
            <Register onLogin={() => setShowRegister(false)} />
          )}
        </Stack.Screen>
      ) : (
        <Stack.Screen name="Login">
          {() => (
            <Login onRegister={() => setShowRegister(true)} />
          )}
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { user } = useAuth();

  const profileImage = getImageUrl(user?.profile_image ?? null);
  const usernameInitial = user?.username?.charAt(0)?.toUpperCase() || '?';

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.secondaryText,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="Início"
        component={Feed}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="⌂" color={color} focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Explorar"
        component={Explore}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="⌕" color={color} focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Álbuns"
        component={Albums}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="▤" color={color} focused={focused} />
          ),
        }}
      />

      <Tab.Screen
        name="Perfil"
        component={Profile}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              color={theme.colors.primary}
              focused={focused}
              imageUri={profileImage}
              fallbackInitial={usernameInitial}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function TabIcon({
  symbol,
  color,
  focused,
  imageUri,
  fallbackInitial,
}: {
  symbol?: string;
  color: string;
  focused: boolean;
  imageUri?: string | null;
  fallbackInitial?: string;
}) {
  return (
    <View
      style={[
        styles.iconContainer,
        focused && styles.iconContainerFocused,
      ]}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={[
            styles.profileImage,
            focused && styles.profileImageFocused,
          ]}
        />
      ) : fallbackInitial ? (
        <View
          style={[
            styles.profileFallback,
            focused && styles.profileFallbackFocused,
          ]}
        >
          <Text style={styles.profileInitial}>
            {fallbackInitial}
          </Text>
        </View>
      ) : (
        <Text style={[styles.icon, { color }]}>
          {symbol}
        </Text>
      )}
    </View>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },

  tabBar: {
    height: 70,
    paddingTop: 7,
    paddingBottom: 7,
    paddingHorizontal: 8,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    elevation: 12,
    shadowColor: '#262238',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  tabBarItem: {
    paddingVertical: 2,
  },

  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },

  iconContainer: {
    width: 38,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconContainerFocused: {
    backgroundColor: '#F0EAFE',
  },

  icon: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '600',
    textAlign: 'center',
  },

  profileImage: {
    width: 27,
    height: 27,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8E5EF',
  },

  profileImageFocused: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },

  profileFallback: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#EDE7FC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D8C9F5',
  },

  profileFallbackFocused: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },

  profileInitial: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.primary,
  },
});