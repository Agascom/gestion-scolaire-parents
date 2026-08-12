import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../config';
import type {
  AuthUser,
  Bulletin,
  Classe,
  Eleve,
  LoginResponse,
  Notification,
  Note,
  SituationFinanciere,
  TypeNotification,
} from '../types';

/**
 * Client HTTP de l'application PARENTS.
 * Consomme l'API Laravel réelle (https://api.agascom.com/api/v1) avec
 * authentification Sanctum (jeton Bearer stocké dans AsyncStorage).
 *
 * Toutes les réponses portent l'enveloppe { success, data, message }.
 * Les helpers déballent l'enveloppe et lèvent une erreur si la requête
 * échoue (HTTP !ok ou success === false), en propageant le message.
 */

const getToken = (): Promise<string | null> =>
  AsyncStorage.getItem(TOKEN_STORAGE_KEY);

/** En-têtes HTTP de base. */
const headers = (extra?: Record<string, string>): Record<string, string> => ({
  Accept: 'application/json',
  'Content-Type': 'application/json',
  ...extra,
});

/** Enveloppe standard de réponse de l'API. */
interface ApiEnveloppe<T> {
  success: boolean;
  data: T;
  message?: string | null;
}

/**
 * Requête générique : envoie la requête, déballle l'enveloppe {success, data}
 * et renvoie `data`. Lève une erreur avec le message de l'API sinon.
 */
async function requete<T>(
  method: 'GET' | 'POST',
  path: string,
  corps?: unknown,
): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: headers(token ? { Authorization: `Bearer ${token}` } : undefined),
    ...(corps !== undefined ? { body: JSON.stringify(corps) } : {}),
  });

  const enveloppe = (await response.json().catch(() => null)) as
    | ApiEnveloppe<T>
    | null;

  if (!response.ok || !enveloppe || enveloppe.success !== true) {
    const message =
      enveloppe?.message?.trim() ||
      `Erreur serveur (${response.status}). Veuillez réessayer.`;
    throw new Error(message);
  }

  return enveloppe.data;
}

/** Requête générique GET avec jeton Bearer si présent. */
export async function get<T>(path: string): Promise<T> {
  return requete<T>('GET', path);
}

/** Requête générique POST avec jeton Bearer si présent. */
export async function post<T>(path: string, corps: unknown): Promise<T> {
  return requete<T>('POST', path, corps);
}

/* -------------------------------------------------------------------------- */
/* Types bruts renvoyés par l'API (snake_case).                               */
/* -------------------------------------------------------------------------- */

interface ClasseRaw {
  id: number;
  libelle: string;
}

interface EleveRaw {
  id: number;
  matricule?: string | null;
  nom: string;
  prenom: string;
  nom_complet?: string | null;
  sexe: string;
  date_naissance?: string | null;
  commune_naissance?: string | null;
  nationalite?: string | null;
  adresse?: string | null;
  photo_path?: string | null;
  statut?: string | null;
  classe_actuelle?: ClasseRaw | null;
  documents?: unknown[];
  created_at?: string | null;
}

interface NoteRaw {
  id: number;
  type: string;
  matiere: string;
  note: number;
  sur: number;
  coefficient: number;
  appreciation: string | null;
  date: string;
}

interface BulletinRaw {
  id: number;
  trimestre: number;
  trimestre_libelle: string;
  moyenne_generale: number;
  rang: number;
  mention: string | null;
  appreciation: string | null;
  statut: string;
}

interface EncaissementRaw {
  id: number;
  libelle_frais: string | null;
  montant: number;
  mode: string | null;
  reference: string | null;
  statut: string;
  date_encaissement: string;
}

interface SituationFinanciereRaw {
  total_frais: number;
  total_paye: number;
  reste: number;
  encaissements: EncaissementRaw[];
}

interface NotificationRaw {
  id: number;
  type: string;
  titre: string;
  message: string;
  canal: string | null;
  lue: boolean;
  date: string;
}

interface LoginUserRaw {
  id: number;
  name?: string | null;
  email?: string | null;
  school_id?: number | null;
  ecole?: unknown;
  roles?: string[];
  permissions?: string[];
  parent?: EleveRaw[] | null;
}

interface LoginPayloadRaw {
  token: string;
  token_type: string;
  user: LoginUserRaw;
}

/* -------------------------------------------------------------------------- */
/* Mapping snake_case -> camelCase.                                           */
/* -------------------------------------------------------------------------- */

function mapEleve(e: EleveRaw): Eleve {
  const classeActuelle: Classe | null = e.classe_actuelle ?? null;
  return {
    id: e.id,
    prenom: e.prenom,
    nom: e.nom,
    nomComplet: e.nom_complet ?? `${e.prenom} ${e.nom}`.trim(),
    sexe: e.sexe === 'F' ? 'F' : 'M',
    dateNaissance: e.date_naissance ?? '',
    communeNaissance: e.commune_naissance ?? '',
    nationalite: e.nationalite ?? '',
    matricule: e.matricule ?? '',
    classe: classeActuelle?.libelle ?? '',
    classeActuelle: classeActuelle,
    niveau: '',
    cycle: '',
    statut: e.statut ?? undefined,
    adresse: e.adresse ?? undefined,
    photo: e.photo_path ?? undefined,
    documents: e.documents,
    createdAt: e.created_at ?? undefined,
  };
}

function mapNote(n: NoteRaw): Note {
  return {
    id: n.id,
    type: n.type,
    matiere: n.matiere,
    note: Number(n.note),
    sur: Number(n.sur),
    coefficient: Number(n.coefficient),
    appreciation: n.appreciation ?? '',
    date: n.date,
  };
}

function mapBulletin(b: BulletinRaw): Bulletin {
  return {
    id: b.id,
    trimestre: Number(b.trimestre),
    libelle: b.trimestre_libelle,
    moyenneGenerale: Number(b.moyenne_generale ?? 0),
    rang: Number(b.rang ?? 0),
    mention: b.mention ?? '-',
    appreciation: b.appreciation ?? '',
    statut: b.statut,
    notes: [],
  };
}

function mapEncaissement(e: EncaissementRaw) {
  return {
    id: e.id,
    libelleFrais: e.libelle_frais,
    montant: Number(e.montant),
    mode: e.mode,
    reference: e.reference,
    statut: e.statut,
    dateEncaissement: e.date_encaissement,
  };
}

function mapSituationFinanciere(s: SituationFinanciereRaw): SituationFinanciere {
  return {
    totalFrais: Number(s.total_frais ?? 0),
    totalPaye: Number(s.total_paye ?? 0),
    reste: Number(s.reste ?? 0),
    encaissements: (s.encaissements ?? []).map(mapEncaissement),
  };
}

function mapTypeNotification(type: string): TypeNotification {
  switch (type) {
    case 'paiement_retard':
      return 'paiement';
    case 'note_publiee':
      return 'notes';
    case 'bulletin_publie':
      return 'bulletin';
    case 'absence':
      return 'absence';
    case 'conseil':
      return 'conseil';
    default:
      return 'general';
  }
}

function mapNotification(n: NotificationRaw): Notification {
  return {
    id: n.id,
    titre: n.titre,
    message: n.message,
    type: mapTypeNotification(n.type),
    date: n.date,
    lu: Boolean(n.lue),
    canal: n.canal ?? undefined,
  };
}

function mapLoginUser(u: LoginUserRaw): AuthUser {
  return {
    id: u.id,
    name: u.name ?? '',
    email: u.email ?? '',
    schoolId: u.school_id ?? undefined,
    ecole: u.ecole,
    roles: u.roles ?? [],
    parent: (u.parent ?? []).map(mapEleve),
  };
}

/* -------------------------------------------------------------------------- */
/* Authentification.                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Connexion d'un utilisateur (parent, enseignant, direction).
 * POST /auth/login -> data : { token, token_type, user }.
 * Enregistre le jeton et l'utilisateur dans AsyncStorage en cas de succès.
 */
export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const data = await post<LoginPayloadRaw>('/auth/login', { email, password });

  if (!data?.token || !data?.user) {
    throw new Error('Réponse de connexion invalide.');
  }

  const user = mapLoginUser(data.user);

  await AsyncStorage.multiSet([
    [TOKEN_STORAGE_KEY, data.token],
    [USER_STORAGE_KEY, JSON.stringify(user)],
  ]);

  return { token: data.token, token_type: data.token_type, user };
}

/**
 * Déconnexion : invalide la session côté serveur puis efface les données locales.
 */
export async function logout(): Promise<void> {
  try {
    const token = await getToken();
    if (token) {
      await post<null>('/auth/logout', {});
    }
  } catch {
    // La déconnexion locale est effectuée quoi qu'il arrive.
  } finally {
    await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
  }
}

/** Récupère l'utilisateur déjà connecté depuis le stockage local. */
export async function getStoredUser(): Promise<AuthUser | null> {
  const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/** Vérifie si un jeton d'authentification est présent. */
export async function hasToken(): Promise<boolean> {
  return (await getToken()) !== null;
}

/* -------------------------------------------------------------------------- */
/* Espace Parents.                                                            */
/* -------------------------------------------------------------------------- */

/** Liste des élèves rattachés au parent connecté. */
export async function fetchMesEleves(): Promise<Eleve[]> {
  const data = await get<EleveRaw[] | null>('/parent/eleves');
  return (data ?? []).map(mapEleve);
}

/** Notes d'un élève du parent connecté. */
export async function fetchNotesEleve(eleveId: number): Promise<Note[]> {
  const data = await get<NoteRaw[] | null>(`/parent/eleves/${eleveId}/notes`);
  return (data ?? []).map(mapNote);
}

/** Bulletins d'un élève du parent connecté. */
export async function fetchBulletinsEleve(
  eleveId: number,
): Promise<Bulletin[]> {
  const data = await get<BulletinRaw[] | null>(
    `/parent/eleves/${eleveId}/bulletins`,
  );
  return (data ?? []).map(mapBulletin);
}

/** Situation financière d'un élève du parent connecté. */
export async function fetchFraisEleve(
  eleveId: number,
): Promise<SituationFinanciere> {
  return mapSituationFinanciere(
    await get<SituationFinanciereRaw>(`/parent/eleves/${eleveId}/frais`),
  );
}

/** Notifications destinées au parent connecté. */
export async function fetchNotifications(): Promise<Notification[]> {
  const data = await get<NotificationRaw[] | null>('/parent/notifications');
  return (data ?? []).map(mapNotification);
}

/** Marque une notification comme lue. */
export async function marquerNotificationLue(
  notificationId: number,
): Promise<Notification> {
  return mapNotification(
    await post<NotificationRaw>(`/parent/notifications/${notificationId}/lue`, {}),
  );
}