# Application PARENTS — Complexe Scolaire

Application mobile Expo / React Native destinée aux **parents** pour suivre la
scolarité de leurs enfants : notes, bulletins, frais de scolarité et
notifications.

## Prérequis

- Node.js 18+ (testé avec Node 24)
- npm 11+
- Expo CLI (installé localement, pas besoin d'installation globale)

## Installation

```bash
npm install
```

## Lancement

```bash
npm run start        # Expo Dev Server (QR code pour Expo Go)
npm run android      # Démarre sur émulateur Android
npm run ios          # Démarre sur simulateur iOS (macOS uniquement)
npm run web          # Démarre en navigateur web
```

Ne pas lancer `expo start` dans une console bloquante en environnement CI.

## Base URL de l'API

L'URL de l'API Laravel est paramétrable dans **`src/config.ts`** :

```ts
export const API_BASE_URL = 'http://10.0.2.2:8000/api';
```

- `10.0.2.2` = localhost vu depuis l'émulateur Android.
- Pour un appareil physique, utiliser l'IP locale de la machine (ex.
  `http://192.168.1.10:8000/api`).

## Authentification

- Le jeton est stocké localement via `AsyncStorage`.
- Écran de connexion : `src/screens/LoginScreen.tsx`.
- Client HTTP : `src/api/client.ts` (login / logout / get / post).
- Garde d'authentification dans `src/navigation/AppNavigator.tsx` :
  jeton présent → Dashboard, sinon → Login.

## Structure du projet

```
app-parents/
├── App.tsx                  # Point d'entrée (rend AppNavigator)
├── src/
│   ├── config.ts            # API_BASE_URL + clés AsyncStorage
│   ├── api/
│   │   └── client.ts        # Client HTTP + authentification
│   ├── types/
│   │   └── index.ts         # Interfaces (Eleve, Note, Frais, …)
│   ├── theme/
│   │   └── colors.ts        # Palette bleu académique + vert
│   ├── data/
│   │   └── mock.ts          # Données de démonstration (Gabon / FCFA)
│   ├── navigation/
│   │   └── AppNavigator.tsx # Stack + garde d'authentification
│   └── screens/
│       ├── LoginScreen.tsx          # Connexion email + mot de passe
│       ├── DashboardScreen.tsx      # Liste des enfants
│       ├── FicheEleveScreen.tsx     # Fiche + accès aux modules
│       ├── NotesScreen.tsx          # Évaluations / notes
│       ├── BulletinsScreen.tsx      # Bulletins trimestriels
│       ├── FraisScreen.tsx          # Frais (FCFA) payé/impayé
│       └── NotificationsScreen.tsx  # Alertes automatiques
└── package.json
```

## Mode démonstration

Tant que l'API Laravel n'est pas branchée, les écrans affichent des données
**mock** gabonaises (`src/data/mock.ts`) : élèves « Moussa Nzeng » et
« Aïcha Nzeng », classe « Terminale D », moyennes /20, frais en FCFA.

Pour `expo install`, toujours utiliser `npx expo install <paquet>` afin de
poser les versions compatibles avec le SDK Expo.