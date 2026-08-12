/**
 * Types métier de l'application PARENTS.
 * Modélisation alignée sur les spécifications fonctionnelles et l'API Laravel.
 */

/** Classe d'un élève (référentiel backend). */
export interface Classe {
  id: number;
  libelle: string;
}

/** Élève lié au parent. */
export interface Eleve {
  id: number;
  prenom: string;
  nom: string;
  nomComplet?: string;
  sexe: 'M' | 'F';
  dateNaissance: string;
  communeNaissance: string;
  nationalite: string;
  matricule: string;
  classe: string;
  classeActuelle?: Classe | null;
  niveau: string;
  cycle: string;
  statut?: string;
  adresse?: string;
  photo?: string;
  documents?: unknown[];
  createdAt?: string;
}

/** Parent / tuteur connecté. */
export interface Parent {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  profession?: string;
  eleves: Eleve[];
}

/** Utilisateur connecté renvoyé par l'API (UserResource + contexte du rôle). */
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  schoolId?: number;
  ecole?: unknown;
  roles: string[];
  parent?: Eleve[];
}

/** Type possible d'une évaluation. */
export type TypeNote = 'interrogation' | 'devoir' | 'composition' | 'examen' | string;

/** Note d'un élève dans une matière. */
export interface Note {
  id: number;
  type: TypeNote;
  matiere: string;
  note: number;
  sur: number;
  coefficient: number;
  moyenne?: number;
  appreciation: string;
  date: string;
}

/** Statut d'un bulletin. */
export type StatutBulletin = 'en_cours' | 'cloture' | string;

/** Bulletin d'un trimestre/semestre. */
export interface Bulletin {
  id: number;
  trimestre: number;
  libelle: string;
  moyenneGenerale: number;
  rang: number;
  mention: string;
  appreciation: string;
  statut: StatutBulletin;
  notes?: Note[];
}

/** Trimestre d'une année académique. */
export interface Trimestre {
  id: number;
  numero: number;
  libelle: string;
  statut: 'en_cours' | 'cloture';
}

/** Détail d'un trimestre avec moyennes et rang. */
export interface TrimestreDetail extends Trimestre {
  moyenneGenerale: number;
  rang: number;
  mention: string;
  appreciation: string;
}

/** Frais de scolarité. */
export interface Frais {
  id: number;
  libelle: string;
  montant: number;
  periodicite: 'annee' | 'trimestre' | 'mensuel';
  echeance: string;
  cycle: string;
}

/** Paiement réalisé par le parent. */
export interface Paiement {
  id: number;
  fraisId: number;
  libelle: string;
  montant: number;
  date: string;
  mode: 'especes' | 'mobile_money' | 'virement' | 'cheque';
  reference: string;
  statut: 'paye' | 'partiel' | 'en_attente' | 'impaye';
  resteALaTete: number;
}

/** Paiement (encaissement) enregistré pour un élève. */
export interface Encaissement {
  id: number;
  libelleFrais: string | null;
  montant: number;
  mode: string | null;
  reference: string | null;
  statut: string;
  dateEncaissement: string;
}

/** Situation financière d'un élève (récapitulatif + encaissements). */
export interface SituationFinanciere {
  totalFrais: number;
  totalPaye: number;
  reste: number;
  encaissements: Encaissement[];
}

/** Type d'une notification. */
export type TypeNotification =
  | 'paiement'
  | 'notes'
  | 'absence'
  | 'conseil'
  | 'bulletin'
  | 'general';

/** Notification / alerte adressée au parent. */
export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: TypeNotification;
  date: string;
  lu: boolean;
  canal?: string | null;
}

/** Enveloppe de réponse de l'API REST (Laravel). */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/** Réponse d'authentification (token + utilisateur connecté). */
export interface LoginResponse {
  token: string;
  token_type?: string;
  user: AuthUser;
}