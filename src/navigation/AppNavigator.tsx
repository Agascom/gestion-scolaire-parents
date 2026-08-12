import * as React from 'react';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { hasToken, getStoredUser } from '../api/client';
import type { Eleve } from '../types';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import FicheEleveScreen from '../screens/FicheEleveScreen';
import NotesScreen from '../screens/NotesScreen';
import BulletinsScreen from '../screens/BulletinsScreen';
import FraisScreen from '../screens/FraisScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

/**
 * Types des paramètres de navigation de l'application.
 * Chaque écran déclare les paramètres qu'il reçoit.
 */
export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  FicheEleve: { eleve: Eleve };
  Notes: { eleve: Eleve };
  Bulletins: { eleve: Eleve };
  Frais: { eleve: Eleve };
  Notifications: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Écran d'attente pendant la lecture du jeton stocké. */
function Chargement() {
  return <Text style={{ padding: 32, textAlign: 'center' }}>Chargement…</Text>;
}

/**
 * Navigation principale avec garde d'authentification :
 * - pas de jeton   -> LoginScreen
 * - jeton présent  -> DashboardScreen
 */
export default function AppNavigator() {
  const [initial, setInitial] = useState<'login' | 'dashboard' | 'loading'>(
    'loading',
  );

  useEffect(() => {
    (async () => {
      try {
        if (await hasToken()) {
          // Rafraîchit l'utilisateur stocké au démarrage.
          await getStoredUser();
          setInitial('dashboard');
        } else {
          setInitial('login');
        }
      } catch {
        setInitial('login');
      }
    })();
  }, []);

  if (initial === 'loading') {
    return <Chargement />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName={initial === 'dashboard' ? 'Dashboard' : 'Login'}
        screenOptions={{
          headerStyle: { backgroundColor: '#1E4E8C' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#F4F7FA' },
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            title: 'Espace Parents',
            headerRight: () => <NotificationsButton />,
          }}
        />
        <Stack.Screen
          name="FicheEleve"
          component={FicheEleveScreen}
          options={{ title: 'Fiche élève' }}
        />
        <Stack.Screen
          name="Notes"
          component={NotesScreen}
          options={{ title: 'Notes & évaluations' }}
        />
        <Stack.Screen
          name="Bulletins"
          component={BulletinsScreen}
          options={{ title: 'Bulletins' }}
        />
        <Stack.Screen
          name="Frais"
          component={FraisScreen}
          options={{ title: 'Frais de scolarité' }}
        />
        <Stack.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{ title: 'Notifications' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function NotificationsButton() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Notifications')}
      style={styles.notifButton}
    >
      <Text style={styles.notifText}>🔔</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  notifButton: {
    marginRight: 4,
    padding: 6,
  },
  notifText: {
    fontSize: 18,
  },
});