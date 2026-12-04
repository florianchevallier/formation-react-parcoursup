# Formation React : back-office de formations

Dépôt des trois jours : démos, application fil rouge (TP), API simulée et Keycloak de formation.

## Prérequis

- Node 26 (`node --version`)
- Docker (pour Keycloak, J3)
- Un éditeur : VS Code propose à l'ouverture les extensions du dépôt (ESLint, Vitest, erreurs TypeScript lisibles) et la version de TypeScript du projet ; IntelliJ Ultimate ou WebStorm conviennent aussi

## Démarrer

```bash
npm ci                 # une seule installation pour tout le dépôt
npm run fil-rouge      # http://localhost:5173
npm run demos          # http://localhost:5174
npm test               # tous les tests
```

Keycloak (J3) : `cd keycloak && docker compose up`, puis utilisateurs `lecteur` / `lecteur` et `gestionnaire` / `gestionnaire`.

## Organisation

| Dossier | Contenu |
|---|---|
| `fil-rouge/` | l'application des TP : liste → détail → édition RJSF, protégée par rôle |
| `demos/` | une démo par fichier, menu en page d'accueil |
| `mock-api/` | API simulée (MSW) aux URL de Kinto, partagée par le navigateur et les tests |
| `keycloak/` | Keycloak 26.8.2 + realm `formation` (client `fil-rouge`, PKCE) |
| `docs/` | [aide-mémoire Java → React/TypeScript](docs/aide-memoire.md) |

## Les TP

Chaque TP a deux branches : `tp-N-debut` (à compléter, voir `fil-rouge/ENONCE.md`) et `tp-N-corrige` (le TP5 a aussi `tp-5-milieu` : les deux pages faites à la main, point de départ du bonus ; les TP6 et TP7 ont aussi `tp-N-corrige-bonus` : le corrigé avec les bonus, `tp-N-corrige` s'arrêtant au TP lui-même).

```bash
git switch tp-1-debut
npm test -w fil-rouge -- tp1-liste   # rouge au départ, vert à la fin
```

| TP | Jour | Sujet |
|---|---|---|
| 1 | J1 | Liste des formations (composant, props, `key`) |
| 2 | J1 | Filtre et formulaire contrôlé |
| 2b | J1 | Pour ceux qui finissent vite : des favoris (state remonté, tableau immuable) |
| 3 | J2 | Routage React Router 8 (layout, paramètres, lazy, 404) |
| 4 | J2 | Hook personnalisé et contexte |
| 4b | J2 | Pour ceux qui finissent vite : les filtres dans l'URL (`useSearchParams`) |
| 5 | J3 | Appels API : un fetch à la main, puis requete() + useApi() |
| 6 | J3 | Routes protégées par rôle Keycloak |
| 7 | J3 | Formulaire RJSF chargé depuis l'API |
| 8 | J3 | Bonus : widget react-select |

`main` contient la solution complète.
