# TP6 · Routes protégées par rôle

**À la fin du TP** : on se connecte avec Keycloak et l'en-tête affiche qui est connecté, avec un bouton « Se déconnecter ». Ce qu'on voit dépend de l'utilisateur : connecté en `lecteur`, le lien « Modifier » disparaît et l'adresse d'édition de BUT Informatique affiche « Accès refusé » ; connecté en `gestionnaire`, la page d'édition s'ouvre ; déconnecté, elle affiche « Connexion requise ».

![À gauche : lecteur connecté, l'édition est refusée. À droite : gestionnaire connecté, la page d'édition (provisoire) s'affiche](tp6-attendu.png)

À gauche, `lecteur` sur l'adresse d'édition ; à droite, `gestionnaire` sur la même adresse. La page d'édition est encore provisoire : elle n'affiche qu'un titre.

**Ce que vous apprenez** : lire les rôles dans le jeton Keycloak, afficher l'utilisateur connecté, et protéger la page d'édition comme votre `ProtectedRoute`.

## 1. Lancez l'application

Keycloak d'abord, dans un terminal à part (laissez-le tourner) :

```bash
cd keycloak
docker compose up
```

Puis, à la racine du dépôt :

```bash
npm run fil-rouge                                       # terminal 1
npm test -w fil-rouge -- tp6-routes-protegees --watch   # terminal 2
```

Ouvrez http://localhost:5173. Gardez ce port : c'est l'adresse de retour déclarée dans Keycloak. Vous retrouvez l'appli du TP5 (la liste, le détail), avec une nouveauté : un lien « Modifier » sur la page d'une formation. Il mène à une page d'édition **ouverte à tout le monde**, et l'en-tête n'a pas encore de bouton de connexion. C'est ce que vous allez corriger.

Les tests n'ont pas besoin de Keycloak : ils simulent la session (`connecter()` dans `src/test/utils.tsx`). Keycloak ne sert qu'à vérifier en vrai.

## 2. Où vous travaillez

Ce qui est **déjà branché** (à lire, pas à écrire) :

```
main.tsx                       <AuthProvider> (react-oidc-context) englobe toute l'appli,
                               avec la configuration de auth/oidcConfig.ts
api/useApi.ts                  le jeton de la session (useAuth().user?.access_token)
                               part dans chaque appel à l'API : en-tête Authorization: Bearer …
router.tsx                     la route …/edition passe par
                               <ProtectedRoute permissionAction="formation:modifier">
pages/FormationEditionPage.tsx page provisoire : le vrai formulaire arrive au TP7
```

Vos trois fichiers, dans l'ordre :

```
auth/permissions.ts       ← étape 1 : lire les rôles dans le jeton, et la table rôle → actions
components/EnTete.tsx     ← étape 2 : se connecter, voir qui on est, se déconnecter
auth/ProtectedRoute.tsx   ← étape 3 : décider ce que la route d'édition affiche
```

Au départ, `rolesDuJeton` renvoie toujours `[]`, `aLaPermission` répond toujours oui, et `ProtectedRoute` affiche la page sans rien vérifier.

Le jeton d'accès est un JWT : trois blocs en base64url séparés par des points. Le bloc du milieu, une fois décodé, ressemble à ceci :

```json
{ "preferred_username": "gestionnaire",
  "realm_access": { "roles": ["offline_access", "uma_authorization", "gestionnaire", "default-roles-formation"] }, … }
```

## 3. À faire

1. **`auth/permissions.ts`**
   - une table : `lecteur` → `['formation:lire']`, `gestionnaire` → `['formation:lire', 'formation:modifier']` ;
   - `rolesDuJeton(jeton)` : prendre le bloc du milieu (`split('.')[1]`), remplacer `-` par `+` et `_` par `/` (base64url → base64), le décoder avec `atob`, puis `JSON.parse`, et renvoyer `realm_access.roles`. Renvoyer `[]` si le jeton est absent ou illisible (`try/catch`) ;
   - `aLaPermission(roles, action)` : vrai si l'un des rôles donne droit à l'action, **en passant par la table** (pas de `roles.includes('gestionnaire')`).
2. **`components/EnTete.tsx`**, avec `const auth = useAuth()` (de `react-oidc-context`) et `const { roles } = usePermissions()` :
   - personne de connecté (`auth.isAuthenticated` faux) : un bouton « Se connecter » qui appelle `auth.signinRedirect()` ;
   - connecté : le nom (`auth.user?.profile.preferred_username`). Facultatif, sans test : ses rôles entre parenthèses (`usePermissions().roles`), par exemple « gestionnaire (gestionnaire) », pour vérifier d'un coup d'œil que votre étape 1 marche ;
   - à côté, un bouton « Se déconnecter » qui appelle `auth.signoutRedirect()`.
3. **`auth/ProtectedRoute.tsx`**, avec `useAuth()`, `useLocation()` (de `react-router`) et `usePermissions()` :
   - `auth.isLoading` vrai : la session est en cours de lecture, affichez un message d'attente ;
   - personne de connecté : `<h1>Connexion requise</h1>` et un bouton « Se connecter » qui appelle `auth.signinRedirect({ state: location.pathname })`. Le `state` fait l'aller-retour chez Keycloak : au retour, `main.tsx` le relit pour revenir sur cette page ;
   - connecté mais sans la permission : `<h1>Accès refusé</h1>` ;
   - sinon : `element`, la page protégée.

## 4. Vérifiez

À l'écran, Keycloak lancé :

- connectez-vous avec `lecteur` / `lecteur` : l'en-tête affiche « lecteur » (et « (lecteur) » si vous avez affiché les rôles), le lien « Modifier » a disparu de la page d'une formation, et http://localhost:5173/formations/initiale/but/f3/edition affiche « Accès refusé » ;
- déconnectez-vous, puis connectez-vous avec `gestionnaire` / `gestionnaire` : « Modifier » réapparaît et mène à la page d'édition ;
- déconnecté, ouvrez directement l'adresse d'édition : « Connexion requise ». Après la connexion, vous revenez sur cette même page.

Puis les tests (terminal 2) : les 9 tests de `tp6-routes-protegees` doivent être verts. Ils vérifient aussi ce qu'on ne voit pas d'un coup d'œil : un jeton illisible, les trois cas de `ProtectedRoute`, le `state` envoyé à Keycloak.

**À retenir** : le front masque, le back refuse. Le jeton est lu ici, pas vérifié : c'est l'API qui vérifie sa signature et les rôles.

**Dans votre code** : comment votre `ProtectedRoute` lit-il les permissions (`permissionAction`) ? Où est la table qui relie les rôles aux actions ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp6-bonus`. Corrigé des bonus : branche `tp-6-corrige-bonus` (`tp-6-corrige` s'arrête au TP).

1. **Rôles d'un client** : `rolesClientDuJeton(jeton, client)` lit `resource_access.<client>.roles` (des rôles déclarés sur un client Keycloak, pas sur le realm). Sortez le décodage dans une fonction commune à `rolesDuJeton` et `rolesClientDuJeton`.
2. **`<SiPermission action sinon>`** (dans `auth/ProtectedRoute.tsx`) : affiche ses enfants seulement si l'utilisateur a la permission, sinon `sinon` (ou rien). C'est la version « bouton » de `ProtectedRoute`. Essayez-le ensuite sur le lien « Modifier » de `pages/FormationDetailPage.tsx`.
3. **Les accents** (sans test) : un nom comme « Hélène » sort abîmé avec `atob` seul, qui renvoie des octets et pas du texte UTF-8. Corrigez avec `Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))`, puis `new TextDecoder().decode(…)`.
