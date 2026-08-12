import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';
import { fetchNotifications, marquerNotificationLue } from '../api/client';
import type { Notification } from '../types';

const LIBELLE_TYPE: Record<Notification['type'], string> = {
  paiement: 'Paiement',
  notes: 'Notes',
  absence: 'Absence',
  conseil: 'Conseil de classe',
  bulletin: 'Bulletin',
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

/**
 * Écran des notifications : alertes automatiques du complexe
 * (paiement en retard, notes publiées, absences, conseil de classe).
 * Appuyer sur une notification non lue la marque comme lue.
 */
export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const liste = await fetchNotifications();
        if (actif) setNotifications(liste);
      } catch (e) {
        if (actif)
          setErreur(
            e instanceof Error
              ? e.message
              : 'Impossible de charger les notifications.',
          );
      } finally {
        if (actif) setChargement(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, []);

  const marquerLue = useCallback(async (notification: Notification) => {
    if (notification.lu) return;
    setNotifications((actuelles) =>
      actuelles.map((n) =>
        n.id === notification.id ? { ...n, lu: true } : n,
      ),
    );
    try {
      await marquerNotificationLue(notification.id);
    } catch {
      // Mise à jour optimiste : la lecture reste marquée localement.
    }
  }, []);

  const rendreNotification = ({ item }: { item: Notification }) => {
    const st = infosType(item.type);
    return (
      <Pressable onPress={() => marquerLue(item)}>
        <View style={[styles.carte, !item.lu && styles.carteNonLue]}>
          <View style={styles.carteEntete}>
            <View>
              <Text style={styles.texteType}>{LIBELLE_TYPE[item.type]}</Text>
              {!item.lu ? <View style={styles.pastilleNonLue} /> : null}
            </View>
            <Text style={styles.date}>{item.date}</Text>
          </View>
          <Text style={styles.titre}>{item.titre}</Text>
          <Text style={styles.message}>{item.message}</Text>
        </View>
      </Pressable>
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
      data={notifications}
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
});