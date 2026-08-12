import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme/colors';
import { MOCK_FRAIS } from '../data/mock';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Frais'>;

type LigneFrais = (typeof MOCK_FRAIS.items)[number];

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

/** Couleur et libellé selon le statut de paiement. */
function infosStatut(statut: LigneFrais['statut']): {
  couleur: string;
  fond: string;
  texte: string;
} {
  switch (statut) {
    case 'paye':
      return { couleur: colors.accent, fond: colors.accentLight, texte: 'Payé' };
    case 'partiel':
      return { couleur: colors.warning, fond: colors.warningLight, texte: 'Payé partiellement' };
    case 'impaye':
      return { couleur: colors.danger, fond: colors.dangerLight, texte: 'Impayé' };
    default:
      return { couleur: colors.textMuted, fond: colors.border, texte: 'En attente' };
  }
}

/**
 * Écran des frais de scolarité de l'élève (montants en FCFA,
 * statut payé / partiel / impayé, reste à payer).
 */
export default function FraisScreen({ route }: Props) {
  const { eleve } = route.params;

  const total = MOCK_FRAIS.items.reduce((somme, i) => somme + i.montant, 0);
  const totalPaye = MOCK_FRAIS.items.reduce((somme, i) => somme + i.paye, 0);
  const totalReste = total - totalPaye;

  const rendreRecap = () => (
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
          <Text style={styles.recapValeur}>{formatFCFA(total)}</Text>
        </View>
        <View style={styles.recapLigne}>
          <Text style={styles.recapLibelle}>Déjà payé</Text>
          <Text style={[styles.recapValeur, styles.recapPaye]}>
            {formatFCFA(totalPaye)}
          </Text>
        </View>
        <View style={styles.recapLigne}>
          <Text style={styles.recapLibelle}>Reste à payer</Text>
          <Text style={[styles.recapValeur, styles.recapReste]}>
            {formatFCFA(totalReste)}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitre}>Détail des frais</Text>
    </View>
  );

  const rendreFrais = ({ item }: { item: LigneFrais }) => {
    const st = infosStatut(item.statut);
    return (
      <View style={styles.carte}>
        <View style={styles.carteEntete}>
          <Text style={styles.fraisLibelle}>{item.libelle}</Text>
          <View style={[styles.badge, { backgroundColor: st.fond }]}>
            <Text style={[styles.badgeTexte, { color: st.couleur }]}>
              {st.texte}
            </Text>
          </View>
        </View>

        <View style={styles.montantLigne}>
          <Text style={styles.montantLabel}>Montant</Text>
          <Text style={styles.montantValeur}>{formatFCFA(item.montant)}</Text>
        </View>

        {item.reste > 0 ? (
          <View style={styles.montantLigne}>
            <Text style={styles.montantLabel}>Reste à payer</Text>
            <Text style={[styles.montantValeur, { color: colors.danger }]}>
              {formatFCFA(item.reste)}
            </Text>
          </View>
        ) : null}

        <Text style={styles.detailLigne}>
          Échéance : {item.echeance}
          {item.mode ? ` — ${LIBELLE_MODE[item.mode] ?? item.mode}` : ''}
        </Text>
        {item.reference ? (
          <Text style={styles.detailLigne}>Référence : {item.reference}</Text>
        ) : null}
      </View>
    );
  };

  return (
    <FlatList
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      data={MOCK_FRAIS.items}
      keyExtractor={(f) => String(f.id)}
      renderItem={rendreFrais}
      ListHeaderComponent={rendreRecap}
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
});