import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme/colors';
import { fetchBulletinsEleve } from '../api/client';
import type { Bulletin } from '../types';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'FicheEleve'>;

/**
 * Fiche élève : informations générales, moyenne générale et accès
 * aux modules Notes, Bulletins et Frais.
 */
export default function FicheEleveScreen({ route, navigation }: Props) {
  const { eleve } = route.params;
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [chargementBulletins, setChargementBulletins] = useState(true);

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const liste = await fetchBulletinsEleve(eleve.id);
        if (actif) setBulletins(liste);
      } catch {
        // La fiche reste consultable sans la moyenne générale.
      } finally {
        if (actif) setChargementBulletins(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [eleve.id]);

  const bulletinCourant = bulletins.find((t) => t.moyenneGenerale > 0);

  const blocMoyenne = (() => {
    if (chargementBulletins) {
      return (
        <View style={styles.section}>
          <ActivityIndicator color={colors.primary} />
        </View>
      );
    }
    if (!bulletinCourant) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitre}>Moyenne générale</Text>
        <View style={styles.moyenneBoite}>
          <Text style={styles.moyenneValeur}>
            {bulletinCourant.moyenneGenerale.toFixed(2).replace('.', ',')}
          </Text>
          <Text style={styles.moyenneInfo}>/ 20</Text>
          <Text style={styles.moyenneRang}> Rang {bulletinCourant.rang} de classe</Text>
          <Text style={styles.moyenneMention}>{bulletinCourant.mention}</Text>
        </View>
      </View>
    );
  })();

  return (
    <ScrollView style={styles.ecran} contentContainerStyle={styles.contenu}>
      <View style={styles.carteIdentite}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexte}>
            {eleve.prenom.charAt(0)}
            {eleve.nom.charAt(0)}
          </Text>
        </View>
        <Text style={styles.nom}>
          {eleve.prenom} {eleve.nom}
        </Text>
        <Text style={styles.matricule}>{eleve.matricule}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitre}>Informations</Text>
        {eleve.classe ? <Ligne libelle="Classe" valeur={eleve.classe} /> : null}
        {eleve.niveau ? <Ligne libelle="Niveau" valeur={eleve.niveau} /> : null}
        {eleve.cycle ? <Ligne libelle="Cycle" valeur={eleve.cycle} /> : null}
        <Ligne libelle="Sexe" valeur={eleve.sexe === 'M' ? 'Masculin' : 'Féminin'} />
        {eleve.dateNaissance ? (
          <Ligne libelle="Date de naissance" valeur={eleve.dateNaissance} />
        ) : null}
        {eleve.communeNaissance ? (
          <Ligne libelle="Commune de naissance" valeur={eleve.communeNaissance} />
        ) : null}
        {eleve.nationalite ? (
          <Ligne libelle="Nationalité" valeur={eleve.nationalite} />
        ) : null}
      </View>

      {blocMoyenne}

      <View style={styles.section}>
        <Text style={styles.sectionTitre}>Modules disponibles</Text>
        <BoutonModule
          titre="Notes & évaluations"
          description="Consulter les dernières notes publiées"
          onPress={() => navigation.navigate('Notes', { eleve })}
        />
        <BoutonModule
          titre="Bulletins scolaires"
          description="Moyennes, rang et mentions par trimestre"
          onPress={() => navigation.navigate('Bulletins', { eleve })}
        />
        <BoutonModule
          titre="Frais de scolarité"
          description="Paiements effectués et restes à payer (FCFA)"
          onPress={() => navigation.navigate('Frais', { eleve })}
        />
      </View>
    </ScrollView>
  );
}

/** Ligne simple libellé / valeur. */
function Ligne({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.ligneLibelle}>{libelle}</Text>
      <Text style={styles.ligneValeur}>{valeur}</Text>
    </View>
  );
}

/** Bouton d'accès à un module. */
function BoutonModule({
  titre,
  description,
  onPress,
}: {
  titre: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <BoutonPressable onPress={onPress}>
      <Text style={styles.moduleTitre}>{titre}</Text>
      <Text style={styles.moduleDescription}>{description}</Text>
      <Text style={styles.moduleFleche}>›</Text>
    </BoutonPressable>
  );
}

/** Pression native sur Android + effet light. */
function BoutonPressable({
  children,
  onPress,
}: {
  children: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.moduleCarte,
        pressed && styles.moduleCarteActif,
      ]}
      onPress={onPress}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: colors.background },
  contenu: { padding: spacing.lg, paddingBottom: spacing.xxl },
  carteIdentite: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarTexte: { color: colors.primary, fontSize: 24, fontWeight: 'bold' },
  nom: { color: colors.white, fontSize: 20, fontWeight: 'bold' },
  matricule: { color: colors.primaryVeryLight, fontSize: 13, marginTop: 4 },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  ligneLibelle: { color: colors.textMuted, fontSize: 14 },
  ligneValeur: { color: colors.text, fontSize: 14, fontWeight: '600' },
  moyenneBoite: { alignItems: 'center', paddingVertical: spacing.sm },
  moyenneValeur: {
    color: colors.accent,
    fontSize: 40,
    fontWeight: 'bold',
  },
  moyenneInfo: { color: colors.textMuted, fontSize: 14, marginTop: 2 },
  moyenneRang: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  moyenneMention: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 2,
    backgroundColor: colors.primaryVeryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  moduleCarte: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleCarteActif: { backgroundColor: colors.primaryVeryLight },
  moduleTitre: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
  },
  moduleDescription: { flex: 2, fontSize: 12, color: colors.textMuted },
  moduleFleche: { fontSize: 22, color: colors.textMuted, marginLeft: spacing.sm },
});