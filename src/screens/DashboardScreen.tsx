import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { fetchMesEleves, getStoredUser, logout } from '../api/client';
import { colors, radius, spacing } from '../theme/colors';
import type { AuthUser, Eleve } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

/**
 * Tableau de bord du parent : liste des enfants qui lui sont rattachés.
 * Appuyer sur un enfant ouvre sa fiche élève.
 */
export default function DashboardScreen({ navigation }: Props) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [chargement, setChargement] = useState(true);
  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const utilisateur = await getStoredUser();
        const liste = await fetchMesEleves();
        if (!actif) return;
        setUser(utilisateur);
        setEleves(liste);
      } catch {
        // Si la récupération échoue, on garde l'utilisateur stocké localement.
      } finally {
        if (actif) setChargement(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, []);

  const deconnexion = useCallback(async () => {
    setDeconnexionEnCours(true);
    try {
      await logout();
      navigation.replace('Login');
    } finally {
      setDeconnexionEnCours(false);
    }
  }, [navigation]);

  if (chargement) {
    return (
      <SafeAreaView style={styles.centrage}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.texteCentre}>
          Chargement de vos enfants…
        </Text>
      </SafeAreaView>
    );
  }

  const rendreEleve = ({ item }: { item: Eleve }) => (
    <Pressable
      style={({ pressed }) => [styles.carte, pressed && styles.carteActif]}
      onPress={() => navigation.navigate('FicheEleve', { eleve: item })}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarTexte}>
          {item.prenom.charAt(0)}
          {item.nom.charAt(0)}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nom}>
          {item.prenom} {item.nom}
        </Text>
        <Text style={styles.detail}>
          {item.classe} — {item.cycle}
        </Text>
        <Text style={styles.detail}>Matricule : {item.matricule}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <View style={styles.bandeau}>
          <Text style={styles.bandeauTitre}>
            Bonjour, {user?.name ?? 'Parent'}
          </Text>
          <Text style={styles.bandeauSous}>
            {eleves.length} enfant(s) inscrit(s) — Année 2025-2026
          </Text>
        </View>

        <Text style={styles.sectionTitre}>Mes enfants</Text>

        <FlatList
          data={eleves}
          keyExtractor={(e) => String(e.id)}
          renderItem={rendreEleve}
          scrollEnabled={false}
          contentContainerStyle={styles.liste}
          ListEmptyComponent={
            <Text style={styles.texteVide}>
              Aucun enfant n'est rattaché à votre compte.
            </Text>
          }
        />

        <Pressable
          style={({ pressed }) => [
            styles.boutonDeconnexion,
            pressed && styles.boutonActif,
          ]}
          onPress={deconnexion}
          disabled={deconnexionEnCours}
        >
          {deconnexionEnCours ? (
            <ActivityIndicator color={colors.danger} />
          ) : (
            <Text style={styles.boutonDeconnexionTexte}>Se déconnecter</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  contenu: { padding: spacing.lg },
  bandeau: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  bandeauTitre: {
    color: colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  bandeauSous: {
    color: colors.primaryVeryLight,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  sectionTitre: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  liste: { gap: spacing.md },
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  carteActif: { backgroundColor: colors.primaryVeryLight },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarTexte: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  info: { flex: 1 },
  nom: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  detail: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  chevron: { fontSize: 26, color: colors.textMuted },
  texteVide: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
  texteCentre: {
    color: colors.textMuted,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  centrage: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boutonDeconnexion: {
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  boutonActif: { opacity: 0.7 },
  boutonDeconnexionTexte: { color: colors.danger, fontWeight: '600' },
});