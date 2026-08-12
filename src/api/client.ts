import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../config';
import type { LoginResponse, Parent } from '../types';

/**
 * Client HTTP de l'application PARENTS.
 * Utilise AsyncStorage pour conserver le jeton Bearer et les informations
 * du parent connecté entre deux lancements de l'application.
 *
 * IMPORTANT : les définitions d'URL ci-dessous correspondent aux futures routes
 * de l'API Laravel. Tant que le backend n'est pas branché, l'application
 * fonctionne en mode démonstration grâce aux données mock (src/data/mock.ts).
 */

const getToken = (): Promise<string | null> =>
  AsyncStorage.getItem(TOKEN_STORAGE_KEY);

/** En-têtes HTTP de base. */
const headers = (extra?: Record<string, string>): Record<string, string> => ({
  Accept: 'application/json',
  'Content-Type': 'application/json',
  ...extra,
});

/**
 * Requête générique GET avec jeton Bearer si présent.
 */
export async function get<T>(path: string): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: headers(token ? { Authorization: `Bearer ${token}` } : undefined),
  });

  if (!response.ok) {
    throw new Error(
      `Erreur serveur (${response.status}). Impossible de récupérer les données.`,
    );
  }

  return response.json();
}

/**
 * Requête générique POST avec jeton Bearer si présent.
 */
export async function post<T>(path: string, body: unknown): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: headers(token ? { Authorization: `Bearer ${token}` } : undefined),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error: { message?: string } = await response.json().catch(() => ({}));
    throw new Error(
      error.message || `Erreur serveur (${response.status}). Veuillez réessayer.`,
    );
  }

  return response.json();
}

/**
 * Authentification du parent (email + mot de passe).
 * Enregistre le jeton et l'utilisateur dans AsyncStorage en cas de succès.
 */
export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await post<LoginResponse>('/auth/parent/login', {
    email,
    password,
  });

  if (!response || !response.token) {
    throw new Error('Réponse de connexion invalide.');
  }

  await AsyncStorage.multiSet([
    [TOKEN_STORAGE_KEY, response.token],
    [USER_STORAGE_KEY, JSON.stringify(response.user)],
  ]);

  return response;
}

/**
 * Déconnexion : invalide la session côté serveur puis efface les données locales.
 */
export async function logout(): Promise<void> {
  try {
    const token = await getToken();
    if (token) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: headers({ Authorization: `Bearer ${token}` }),
      });
    }
  } catch {
    // La déconnexion locale est effectuée quoi qu'il arrive.
  }
  await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
}

/** Récupère le parent déjà connecté depuis le stockage local. */
export async function getStoredUser(): Promise<Parent | null> {
  const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Parent) : null;
}

/** Vérifie si un jeton d'authentification est présent. */
export async function hasToken(): Promise<boolean> {
  return (await getToken()) !== null;
}

/*
 * Endpoints prévus (à brancher quand l'API Laravel sera disponible) :
 *
 * export const fetchMesEleves = () => get<Parent>('/parent/eleves');
 * export const fetchFraisEleve = (eleveId: number) =>
 *   get<Frais[]>('/eleves/${eleveId}/frais');
 * export const fetchNotesEleve = (eleveId: number, trimestreId?: number) =>
 *   get<Note[]>(`/eleves/${eleveId}/notes${trimestreId ? `?trimestre=${trimestreId}` : ''}`);
 * export const fetchBulletinsEleve = (eleveId: number) =>
 *   get<Bulletin[]>('/eleves/${eleveId}/bulletins');
 * export const fetchNotifications = () => get<Notification[]>('/parent/notifications');
 */