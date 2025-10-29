import React, { useEffect, useState, useCallback, useMemo, createContext, useContext } from 'react';
import { View, ActivityIndicator, Alert, Platform, LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';

import {
  signIn,
  signUp,
  signOut,
  getCurrentUserProfile,
  updateUserProfile,
  postRide,
  searchRides,
  matchRidesRealtime,
  bookRide,
  processPayment,
  getBookingHistory,
  trackRide,
  submitRating,
  sendMessage,
  getChatMessages,
  triggerSOS,
  getAdminDashboardData,
  resolveReport,
  fetchNotifications,
  markNotificationRead,
} from './api';

import {
  styles,
  theme,
  globalStyles,
} from './styles';

import AuthScreen from './screens/AuthScreen';
import ProfileScreen from './screens/ProfileScreen';
import RidePostScreen from './screens/RidePostScreen';
import RideSearchScreen from './screens/RideSearchScreen';
import RideMatchScreen from './screens/RideMatchScreen';
import BookingScreen from './screens/BookingScreen';
import RideTrackingScreen from './screens/RideTrackingScreen';
import RatingsScreen from './screens/RatingsScreen';
import ChatScreen from './screens/ChatScreen';
import SafetyScreen from './screens/SafetyScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';

type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profilePictureUrl?: string;
  preferences?: Record<string, any>;
  vehicleInfo?: Record<string, any>;
  verified: boolean;
  roles: string[];
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (credentials: { email: string; password: string }) => Promise<void>;
  signUp: (data: { name: string; email: string; password: string; phone?: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const Stack = createStackNavigator();

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

const AuthProvider: React.FC = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserFromStorage = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      if (token) {
        const profile = await getCurrentUserProfile(token);
        setUser(profile);
      }
    } catch (error) {
      console.error('Failed to load user from storage', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  const signInHandler = useCallback(
    async (credentials: { email: string; password: string }) => {
      setLoading(true);
      try {
        const { token, user: userProfile } = await signIn(credentials);
        await SecureStore.setItemAsync('authToken', token);
        setUser(userProfile);
      } catch (error) {
        Alert.alert('Sign In Failed', error.message || 'Please check your credentials and try again.');
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const signUpHandler = useCallback(
    async (data: { name: string; email: string; password: string; phone?: string }) => {
      setLoading(true);
      try {
        const { token, user: userProfile } = await signUp(data);
        await SecureStore.setItemAsync('authToken', token);
        setUser(userProfile);
      } catch (error) {
        Alert.alert('Sign Up Failed', error.message || 'Please check your details and try again.');
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const signOutHandler = useCallback(async () => {
    setLoading(true);
    try {
      await signOut();
      await SecureStore.deleteItemAsync('authToken');
      setUser(null);
    } catch (error) {
      Alert.alert('Sign Out Failed', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshUserProfile = useCallback(async () => {
    if (!user) return;
    try {
      const updatedProfile = await getCurrentUserProfile();
      setUser(updatedProfile);
    } catch (error) {
      console.warn('Failed to refresh user profile', error);
    }
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn: signInHandler,
      signUp: signUpHandler,
      signOut: signOutHandler,
      refreshUserProfile,
    }),
    [user, loading, signInHandler, signUpHandler, signOutHandler, refreshUserProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const App: React.FC = () => {
  const { user, loading } = useAuth();

  useEffect(() => {
    LogBox.ignoreLogs(['Setting a timer']); // Ignore timer warnings from some libs
  }, []);

  // Register for push notifications and handle incoming notifications
  useEffect(() => {
    async function registerForPushNotifications() {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission required', 'Push notifications permission is required for full functionality.');
          return;
        }
        const token = (await Notifications.getExpoPushTokenAsync()).data;
        // TODO: Send token to backend for notifications
      } catch (error) {
        console.warn('Failed to register for push notifications', error);
      }
    }
    registerForPushNotifications();

    const subscription = Notifications.addNotificationReceivedListener(notification => {
      // Handle foreground notifications if needed
    });

    return () => subscription.remove();
  }, []);

  if (loading) {
    return (
      <View style={[globalStyles.flexCenter, globalStyles.fullScreen, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.primary },
          headerTintColor: theme.colors.onPrimary,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
            <Stack.Screen name="PostRide" component={RidePostScreen} options={{ title: 'Post a Ride' }} />
            <Stack.Screen name="SearchRides" component={RideSearchScreen} options={{ title: 'Search Rides' }} />
            <Stack.Screen name="RideMatch" component={RideMatchScreen} options={{ title: 'Matching Rides' }} />
            <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Booking & Payment' }} />
            <Stack.Screen name="RideTracking" component={RideTrackingScreen} options={{ title: 'Ride Tracking' }} />
            <Stack.Screen name="Ratings" component={RatingsScreen} options={{ title: 'Ratings & Reviews' }} />
            <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
            <Stack.Screen name="Safety" component={SafetyScreen} options={{ title: 'Safety & Emergency' }} />
            {user.roles.includes('admin') && (
              <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: 'Admin Dashboard' }} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const RootApp: React.FC = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

export default RootApp;