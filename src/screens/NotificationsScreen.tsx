import { FlatList, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';
import { MOCK_NOTIFICATIONS } from '../data/mock';
import type { Notification } from '../types';

const LIBELLE_TYPE: Record<Notification['type'], string> = {
  paiement: 'Paiement',
  notes: 'Notes',
  absence: 'Absence',
  conseil: 'Conseil de classe',
  general: 'Information',
};

function infosType(type: Notification['type']): { fond: string; couleur: string } {
  switch (type) {
    case 'paiement':
      return { fond: colors.dangerLight, couleur: colors.danger };
    case 'notes':
      return { fond: colors.accentLight, couleur: colors.accent };
    case 'absence':
      return { fond: colors.warningLight, couleur: colors.warning };
    default:
      return { fond: colors.primaryVeryLight, couleur: colors.primary };
  }
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const jj = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${jj}/${mm}/${d.getFullYear()} à ${hh}:${min}`;
}

/**
 * Écran des notifications : alertes automatiques du complexe
 * (paiement en retard, notes publiées, absences, conseil de classe).
 */
export default function NotificationsScreen() {
  const rendreNotification = ({ item }: { item: Notification }) => {
    const st = infosType(item.type);
    return (
      <View style={[styles.carte, !item.lu && styles.carteNonLue]}>
        <View style={styles.carteEntete}>
          <View>
            <Text style={styles.texteType}>{LIBELLE_TYPE[item.type]}</Text>
            {!item.lu ? <View style={styles.pastilleNonLue} /> : null}
          </View>
          <Text style={styles.date}>{formatDate(item.date)}</Text>
        </View>
        <Text style={styles.titre}>{item.titre}</Text>
        <Text style={styles.message}>{item.message}</Text>
      </View>
    );
  };

  return (
    <FlatList
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      data={MOCK_NOTIFICATIONS}
      keyExtractor={(n) => String(n.id)}
      renderItem={rendreNotification}
      ItemSeparatorComponent={() => <View style={styles.separateur} />}
      ListEmptyComponent={
        <Text style={styles.texteVide}>
          Aucune notification pour le moment.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: colors.background },
  contenu: { padding: spacing.lg, paddingBottom: spacing.xxl },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  carteNonLue: {
    borderLeftColor: colors.primary,
    borderLeftWidth: 4,
  },
  carteEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  texteType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
    backgroundColor: colors.primaryVeryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  pastilleNonLue: {
    position: 'absolute',
    top: -2,
    right: -6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.danger,
  },
  date: { color: colors.textMuted, fontSize: 12 },
  titre: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: spacing.sm,
  },
  message: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  separateur: { height: spacing.sm },
  texteVide: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});