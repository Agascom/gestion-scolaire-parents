import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme/colors';
import { fetchBulletinsEleve } from '../api/client';
import type { Bulletin } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Bulletins'>;

function formatNote(n: number): string {
  return n.toFixed(2).replace('.', ',');
}

/**
 * Écran des bulletins par trimestre : moyenne générale, rang, mention
 * et appréciation du professeur principal.
 */
export default function BulletinsScreen({ route }: Props) {
  const { eleve } = route.params;
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const liste = await fetchBulletinsEleve(eleve.id);
        if (actif) setBulletins(liste);
      } catch (e) {
        if (actif)
          setErreur(
            e instanceof Error
              ? e.message
              : 'Impossible de charger les bulletins.',
          );
      } finally {
        if (actif) setChargement(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [eleve.id]);

  const rendreTrimestre = ({ item }: { item: Bulletin }) => {
    const disponible = item.moyenneGenerale > 0;
    return (
      <View style={styles.carte}>
        <View style={styles.carteEntete}>
          <Text style={styles.libelle}>{item.libelle}</Text>
          <View
            style={[
              styles.badge,
              item.statut === 'cloture'
                ? styles.badgeCloture
                : styles.badgeEnCours,
            ]}
          >
            <Text
              style={[
                styles.badgeTexte,
                item.statut === 'cloture'
                  ? styles.badgeClotureTexte
                  : styles.badgeEnCoursTexte,
              ]}
            >
              {item.statut === 'cloture' ? 'Clôturé' : 'En cours'}
            </Text>
          </View>
        </View>

        {disponible ? (
          <>
            <View style={styles.moyenneBoite}>
              <Text style={styles.moyenneValeur}>
                {formatNote(item.moyenneGenerale)}
              </Text>
              <Text style={styles.moyenneInfo}>/ 20</Text>
            </View>
            <View style={styles.ligne}>
              <Text style={styles.ligneLibelle}>Rang de classe</Text>
              <Text style={styles.ligneValeur}>{item.rang}ᵉ</Text>
            </View>
            <View style={styles.ligne}>
              <Text style={styles.ligneLibelle}>Mention</Text>
              <Text style={[styles.ligneValeur, styles.mention]}>
                {item.mention}
              </Text>
            </View>
            <Text style={styles.appreciation}>
              Appréciation : {item.appreciation}
            </Text>
          </>
        ) : (
          <Text style={styles.texteIndisponible}>
            Bulletins non encore disponibles pour ce trimestre.
          </Text>
        )}
      </View>
    );
  };

  if (chargement) {
    return (
      <View style={styles.centrage}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={styles.centrage}>
        <Text style={styles.texteErreur}>{erreur}</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      data={bulletins}
      keyExtractor={(t) => String(t.id)}
      renderItem={rendreTrimestre}
      ListHeaderComponent={
        <View style={styles.bandeau}>
          <Text style={styles.bandeauTitre}>
            {eleve.prenom} {eleve.nom} — {eleve.classe}
          </Text>
          <Text style={styles.bandeauSous}>
            Année scolaire 2025-2026
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.texteVide}>
          Aucun bulletin disponible pour le moment.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: colors.background },
  contenu: { padding: spacing.lg, paddingBottom: spacing.xxl },
  bandeau: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  bandeauTitre: { color: colors.white, fontSize: 17, fontWeight: 'bold' },
  bandeauSous: { color: colors.primaryVeryLight, fontSize: 13, marginTop: 4 },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  carteEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  libelle: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm },
  badgeCloture: { backgroundColor: colors.accentLight },
  badgeEnCours: { backgroundColor: colors.warningLight },
  badgeTexte: { fontSize: 11, fontWeight: 'bold' },
  badgeClotureTexte: { color: colors.accent },
  badgeEnCoursTexte: { color: colors.warning },
  moyenneBoite: { alignItems: 'center', marginVertical: spacing.sm },
  moyenneValeur: { color: colors.accent, fontSize: 34, fontWeight: 'bold' },
  moyenneInfo: { color: colors.textMuted, fontSize: 13 },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  ligneLibelle: { color: colors.textMuted, fontSize: 14 },
  ligneValeur: { color: colors.text, fontSize: 14, fontWeight: '600' },
  mention: { color: colors.primary, fontWeight: 'bold' },
  appreciation: {
    marginTop: spacing.sm,
    fontSize: 13,
    fontStyle: 'italic',
    color: colors.textMuted,
  },
  texteIndisponible: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: 13,
  },
  centrage: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texteErreur: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  texteVide: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});