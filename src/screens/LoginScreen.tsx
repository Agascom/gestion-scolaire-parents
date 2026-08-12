import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { login } from '../api/client';
import { colors, radius, spacing } from '../theme/colors';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

/**
 * Écran de connexion du parent (email + mot de passe).
 * En cas de succès, le jeton est stocké et la navigation bascule vers le Dashboard.
 */
export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  const seConnecter = async () => {
    setErreur('');

    if (!email.trim() || !password.trim()) {
      setErreur('Veuillez renseigner votre email et votre mot de passe.');
      return;
    }

    setChargement(true);
    try {
      await login(email.trim(), password);
      navigation.replace('Dashboard');
    } catch (e) {
      setErreur(
        e instanceof Error
          ? e.message
          : 'Connexion impossible. Veuillez réessayer.',
      );
    } finally {
      setChargement(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <View style={styles.entete}>
            <Text style={styles.titre}>Espace Parents</Text>
            <Text style={styles.sousTitre}>
              Complexe Scolaire Le Grand Savoir
            </Text>
            <Text style={styles.sousTitre2}>
              Suivez la scolarité de vos enfants en temps réel
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Adresse email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="parent@exemple.ga"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
            />

            {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

            <Pressable
              style={({ pressed }) => [
                styles.bouton,
                pressed && styles.boutonActif,
              ]}
              onPress={seConnecter}
              disabled={chargement}
            >
              {chargement ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.boutonTexte}>Se connecter</Text>
              )}
            </Pressable>

            <Text style={styles.aide}>
              Accès réservé aux parents. En cas de problème, contactez le
              secrétariat de l'école.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  flex: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  entete: { alignItems: 'center', marginBottom: spacing.xl },
  titre: {
    color: colors.white,
    fontSize: 28,
    fontWeight: 'bold',
  },
  sousTitre: {
    color: colors.primaryVeryLight,
    fontSize: 15,
    marginTop: spacing.sm,
  },
  sousTitre2: {
    color: colors.primaryVeryLight,
    fontSize: 13,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.background,
    marginBottom: spacing.lg,
  },
  erreur: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: spacing.md,
  },
  bouton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  boutonActif: { opacity: 0.85 },
  boutonTexte: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  aide: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});