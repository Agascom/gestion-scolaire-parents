import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme/colors';
import { fetchNotesEleve } from '../api/client';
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
  const [notes, setNotes] = useState<Note[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const liste = await fetchNotesEleve(eleve.id);
        if (actif) setNotes(liste);
      } catch (e) {
        if (actif)
          setErreur(
            e instanceof Error ? e.message : 'Impossible de charger les notes.',
          );
      } finally {
        if (actif) setChargement(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [eleve.id]);

  const moyenneParMatiere = useMemo(() => {
    const moyennes: Record<string, { somme: number; coef: number }> = {};
    for (const e of notes) {
      const entree = (moyennes[e.matiere] ??= { somme: 0, coef: 0 });
      entree.somme += e.note * e.coefficient;
      entree.coef += e.coefficient;
    }
    return Object.entries(moyennes).map(([matiere, m]) => ({
      matiere,
      moyenne: m.coef > 0 ? m.somme / m.coef : 0,
    }));
  }, [notes]);

  const rendreEntete = () => (
    <View>
      <View style={styles.bandeau}>
        <Text style={styles.bandeauTitre}>
          {eleve.prenom} {eleve.nom} — {eleve.classe}
        </Text>
        <Text style={styles.bandeauSous}>
          Évaluations et compositions publiées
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
          <Text style={styles.badgeTypeTexte}>
            {LIBELLE_TYPE[item.type] ?? item.type}
          </Text>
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
      data={notes}
      keyExtractor={(n) => String(n.id)}
      renderItem={rendreEvaluation}
      ListHeaderComponent={rendreEntete}
      ListEmptyComponent={
        <Text style={styles.texteVide}>
          Aucune note publiée pour le moment.
        </Text>
      }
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