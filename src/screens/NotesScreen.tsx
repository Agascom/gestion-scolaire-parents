import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme/colors';
import { MOCK_NOTES } from '../data/mock';
import type { Note } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Notes'>;

const LIBELLE_TYPE: Record<Note['type'], string> = {
  interrogation: 'Interrogation',
  devoir: 'Devoir',
  composition: 'Composition',
  examen: 'Examen',
};

/** Récupère une couleur d'appréciation selon la note /20. */
function couleurNote(note: number): string {
  if (note >= 14) return colors.score.good;
  if (note >= 10) return colors.score.average;
  return colors.score.low;
}

function formatNote(n: number): string {
  return n.toFixed(2).replace('.', ',');
}

/**
 * Écran des notes et évaluations d'un élève.
 * Affiche la moyenne de chaque matière en plus des évaluations.
 */
export default function NotesScreen({ route }: Props) {
  const { eleve } = route.params;

  const moyenneParMatiere = (() => {
    const moyennes: Record<string, { somme: number; coef: number }> = {};
    for (const e of MOCK_NOTES.evaluations) {
      const entree = (moyennes[e.matiere] ??= { somme: 0, coef: 0 });
      entree.somme += e.moyenne * e.coefficient;
      entree.coef += e.coefficient;
    }
    return Object.entries(moyennes).map(([matiere, m]) => ({
      matiere,
      moyenne: m.somme / m.coef,
    }));
  })();

  const rendreEntete = () => (
    <View>
      <View style={styles.bandeau}>
        <Text style={styles.bandeauTitre}>
          {eleve.prenom} {eleve.nom} — {eleve.classe}
        </Text>
        <Text style={styles.bandeauSous}>
          Trimestre 2 — Année 2025-2026
        </Text>
      </View>

      <Text style={styles.sectionTitre}>Moyennes par matière</Text>
      <View style={styles.moyennesCarte}>
        {moyenneParMatiere.map((m) => (
          <View key={m.matiere} style={styles.moyenneLigne}>
            <Text style={styles.moyenneNom}>{m.matiere}</Text>
            <Text
              style={[
                styles.moyenneValeur,
                { color: couleurNote(m.moyenne) },
              ]}
            >
              {formatNote(m.moyenne)}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitre}>Détail des évaluations</Text>
    </View>
  );

  const rendreEvaluation = ({ item }: { item: Note }) => (
    <View style={styles.carte}>
      <View style={styles.carteLigne}>
        <Text style={styles.matiere}>{item.matiere}</Text>
        <View style={[styles.badgeType, badgeStyle(item.type)]}>
          <Text style={styles.badgeTypeTexte}>{LIBELLE_TYPE[item.type]}</Text>
        </View>
      </View>
      <View style={styles.carteLigne}>
        <Text style={styles.note}>
          <Text style={{ color: couleurNote(item.note) }}>{formatNote(item.note)}</Text>
          {' '}/ {item.sur}
        </Text>
        <Text style={styles.coef}>Coefficient {item.coefficient}</Text>
      </View>
      <Text style={styles.appreciation}>« {item.appreciation} »</Text>
      <Text style={styles.date}>Date : {item.date}</Text>
    </View>
  );

  return (
    <FlatList
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      data={MOCK_NOTES.evaluations}
      keyExtractor={(n) => String(n.id)}
      renderItem={rendreEvaluation}
      ListHeaderComponent={rendreEntete}
    />
  );
}

function badgeStyle(type: Note['type']) {
  switch (type) {
    case 'composition':
      return styles.badgeComposition;
    case 'devoir':
      return styles.badgeDevoir;
    default:
      return styles.badgeInterrogation;
  }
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
  sectionTitre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  moyennesCarte: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  moyenneLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  moyenneNom: { color: colors.text, fontSize: 14 },
  moyenneValeur: { fontSize: 14, fontWeight: 'bold' },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  carteLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  matiere: { fontSize: 15, fontWeight: 'bold', color: colors.text, flex: 1 },
  badgeType: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  badgeTypeTexte: { fontSize: 11, fontWeight: 'bold' },
  badgeInterrogation: {
    backgroundColor: colors.primaryVeryLight,
  },
  badgeInterrogationTexte: { color: colors.primary },
  badgeDevoir: { backgroundColor: colors.warningLight },
  badgeComposition: { backgroundColor: colors.accentLight },
  note: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginTop: spacing.sm },
  coef: { color: colors.textMuted, fontSize: 12, marginTop: spacing.sm },
  appreciation: {
    color: colors.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: spacing.md,
  },
  date: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
});