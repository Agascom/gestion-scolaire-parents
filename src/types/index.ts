/**
 * Types métier de l'application PARENTS.
 * Modélisation alignée sur les spécifications fonctionnelles.
 */

/** Élève lié au parent. */
export interface Eleve {
  id: number;
  prenom: string;
  nom: string;
  sexe: 'M' | 'F';
  dateNaissance: string;
  communeNaissance: string;
  nationalite: string;
  matricule: string;
  classe: string;
  niveau: string;
  cycle: string;
  photo?: string;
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

/** Note d'un élève dans une matière. */
export interface Note {
  id: number;
  type: 'interrogation' | 'devoir' | 'composition' | 'examen';
  matiere: string;
  note: number;
  sur: number;
  coefficient: number;
  moyenne: number;
  appreciation: string;
  date: string;
}

/** Bulletins d'un trimestre/semestre. */
export interface Bulletin {
  id: number;
  trimestre: number;
  libelle: string;
  moyenneGenerale: number;
  rang: number;
  mention: string;
  appreciation: string;
  notes: Note[];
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

/** Notification / alerte adressée au parent. */
export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: 'paiement' | 'notes' | 'absence' | 'conseil' | 'general';
  date: string;
  lu: boolean;
}

/** Enveloppe de réponse de l'API REST (Laravel). */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/** Réponse d'authentification. */
export interface LoginResponse {
  token: string;
  user: Parent;
}