import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme/colors';
import { fetchFraisEleve } from '../api/client';
import type { Encaissement, SituationFinanciere } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Frais'>;

const LIBELLE_MODE: Record<string, string> = {
  especes: 'Espèces',
  mobile_money: 'Mobile Money',
  virement: 'Virement',
  cheque: 'Chèque',
};

function formatFCFA(montant: number): string {
  return montant
    .toLocaleString('fr-FR')
    .replace(/\u202f/g, ' ')
    .replace(/\u00a0/g, ' ') + ' FCFA';
}

/** Couleur et libellé selon le statut du paiement. */
function infosStatut(statut: Encaissement['statut']): {
  couleur: string;
  fond: string;
  texte: string;
} {
  switch (statut) {
    case 'paye':
      return { couleur: colors.accent, fond: colors.accentLight, texte: 'Payé' };
    case 'partiel':
      return { couleur: colors.warning, fond: colors.warningLight, texte: 'Payé partiellement' };
    case 'en_attente':
      return { couleur: colors.textMuted, fond: colors.border, texte: 'En attente' };
    default:
      return { couleur: colors.textMuted, fond: colors.border, texte: statut };
  }
}

/**
 * Écran des frais de scolarité de l'élève (montants en FCFA,
 * récapitulatif et détail des paiements enregistrés).
 */
export default function FraisScreen({ route }: Props) {
  const { eleve } = route.params;
  const [situation, setSituation] = useState<SituationFinanciere | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const donnees = await fetchFraisEleve(eleve.id);
        if (actif) setSituation(donnees);
      } catch (e) {
        if (actif)
          setErreur(
            e instanceof Error
              ? e.message
              : 'Impossible de charger la situation financière.',
          );
      } finally {
        if (actif) setChargement(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [eleve.id]);

  const rendreRecap = () =>
    situation ? (
      <View>
        <View style={styles.bandeau}>
          <Text style={styles.bandeauTitre}>
            {eleve.prenom} {eleve.nom} — {eleve.classe}
          </Text>
          <Text style={styles.bandeauSous}>Année scolaire 2025-2026</Text>
        </View>

        <View style={styles.recapCarte}>
          <View style={styles.recapLigne}>
            <Text style={styles.recapLibelle}>Total des frais</Text>
            <Text style={styles.recapValeur}>{formatFCFA(situation.totalFrais)}</Text>
          </View>
          <View style={styles.recapLigne}>
            <Text style={styles.recapLibelle}>Déjà payé</Text>
            <Text style={[styles.recapValeur, styles.recapPaye]}>
              {formatFCFA(situation.totalPaye)}
            </Text>
          </View>
          <View style={styles.recapLigne}>
            <Text style={styles.recapLibelle}>Reste à payer</Text>
            <Text style={[styles.recapValeur, styles.recapReste]}>
              {formatFCFA(situation.reste)}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitre}>Détail des paiements</Text>
      </View>
    ) : null;

  const rendreEncaissement = ({ item }: { item: Encaissement }) => {
    const st = infosStatut(item.statut);
    return (
      <View style={styles.carte}>
        <View style={styles.carteEntete}>
          <Text style={styles.fraisLibelle}>{item.libelleFrais ?? 'Paiement'}</Text>
          <View style={[styles.badge, { backgroundColor: st.fond }]}>
            <Text style={[styles.badgeTexte, { color: st.couleur }]}>
              {st.texte}
            </Text>
          </View>
        </View>

        <View style={styles.montantLigne}>
          <Text style={styles.montantLabel}>Montant payé</Text>
          <Text style={styles.montantValeur}>{formatFCFA(item.montant)}</Text>
        </View>

        <Text style={styles.detailLigne}>Date : {item.dateEncaissement}</Text>
        {item.mode ? (
          <Text style={styles.detailLigne}>
            Mode : {LIBELLE_MODE[item.mode] ?? item.mode}
          </Text>
        ) : null}
        {item.reference ? (
          <Text style={styles.detailLigne}>Référence : {item.reference}</Text>
        ) : null}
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
      data={situation?.encaissements ?? []}
      keyExtractor={(f) => String(f.id)}
      renderItem={rendreEncaissement}
      ListHeaderComponent={rendreRecap}
      ListEmptyComponent={
        <Text style={styles.texteVide}>
          Aucun paiement enregistré pour le moment.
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
  recapCarte: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recapLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  recapLibelle: { color: colors.textMuted, fontSize: 14 },
  recapValeur: { color: colors.text, fontSize: 14, fontWeight: 'bold' },
  recapPaye: { color: colors.accent },
  recapReste: { color: colors.danger },
  sectionTitre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  carteEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fraisLibelle: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
  },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm },
  badgeTexte: { fontSize: 11, fontWeight: 'bold' },
  montantLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  montantLabel: { color: colors.textMuted, fontSize: 13 },
  montantValeur: { color: colors.text, fontSize: 14, fontWeight: 'bold' },
  detailLigne: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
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