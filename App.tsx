import AppNavigator from './src/navigation/AppNavigator';

/**
 * Point d'entrée de l'application PARENTS.
 * Le NavigationContainer et la garde d'authentification sont gérés
 * par AppNavigator (src/navigation/AppNavigator.tsx).
 */
export default function App() {
  return <AppNavigator />;
}