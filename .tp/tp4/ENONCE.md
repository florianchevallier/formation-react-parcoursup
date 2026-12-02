# TP4 · Charger les formations par un hook et un contexte

**À la fin du TP** : les formations viennent maintenant de l'API (une fausse API qui tourne dans le navigateur) : après un bref « Chargement… », la même liste qu'avant s'affiche. Une formation qui n'existe pas, à l'adresse `/formations/initiale/bts/inconnue`, affiche « Formation introuvable. ».

![En haut, la liste chargée depuis la fausse API ; en bas, le détail d'un id inconnu : « Formation introuvable. »](tp4-attendu.png)

À l'écran, presque rien ne change : un bref « Chargement… », puis la liste. La différence est dans l'onglet Réseau des outils du navigateur : chaque page appelle maintenant `/kinto/v1/buckets/catalogue/collections/formations/records`.

**Ce que vous apprenez** : brancher le fil rouge sur l'API. Un contexte fournit l'API à toute l'appli (comme une injection de dépendances), et un hook personnalisé gère le chargement : en cours, réussi, en erreur.

## 1. Lancez l'application

```bash
git switch tp-4-debut
npm run fil-rouge                                    # terminal 1
npm test -w fil-rouge -- tp4-hook-contexte --watch   # terminal 2
```

Ouvrez http://localhost:5173/formations. Vous retrouvez la fin du TP3 : le menu, la liste, le détail. Les données viennent toujours du tableau de `mock-api/data.ts`, lu directement par `hooks/formations.ts`.

Nouveau : au démarrage, `main.tsx` lance une **fausse API** (MSW, Mock Service Worker). Elle répond dans le navigateur aux adresses `/kinto/v1/…`, avec la même forme que l'API Kinto de votre projet, après 150 ms d'attente. Personne ne l'appelle encore : c'est le but du TP.

6 des 7 tests du terminal 2 sont rouges. « Formation introuvable. » est déjà vert : il doit le rester.

## 2. Où vous travaillez

```
main.tsx                    ← démarre la fausse API ; doit fournir l'API à toute l'appli
api/ApiContext.tsx          ← le contexte : ApiProvider (fournit) et useApi() (lit)
  api/formations.ts            les appels : listerFormations, lireFormation… (prêt)
  api/fetchWrapper.ts          fetch, JSON et HttpError, en version simple (prêt, le TP5 l'améliore)
hooks/formations.ts         ← useFormations() et useFormation(id) : du tableau à l'API
pages/FormationDetailPage   ← un message clair sur une 404
```

`types.ts` contient déjà le type de l'état, celui que les pages lisent depuis le TP3 :

```ts
type Etat<T> =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: T }
  | { statut: 'erreur'; erreur: Error }
```

Les pages (`FormationsPage`, `FormationDetailPage`) affichent déjà les trois cas : vous ne touchez qu'aux hooks qu'elles appellent, et à un message d'erreur.

## 3. À faire

1. **`main.tsx`** : entourez le `<Suspense>` de `<ApiProvider>` (importé de `./api/ApiContext`).
2. **`api/ApiContext.tsx`** :
   - `ApiProvider` construit l'API une seule fois, avec `useMemo` : `creerApi(creerFetchWrapper(API_URL, () => undefined))`. Le `() => undefined` lit le jeton de connexion : il n'y en a pas encore (TP6). Puis il la fournit : `<ApiContext value={api}>{children}</ApiContext>`.
   - `useApi()` lit le contexte avec `use(ApiContext)`. S'il est vide (pas d'`ApiProvider` au-dessus), il lève `new Error('useApi doit être appelé sous <ApiProvider>')`.
3. **La liste, dans `hooks/formations.ts`**. Dans `useFormations()`, lisez l’API avec `useApi()`. Initialisez un état de type `Etat<Formation[]>` à `{ statut: 'chargement' }`. Dans un effet qui dépend de `api`, créez un `AbortController` et lancez `api.listerFormations(controleur.signal)`. Rangez le succès ou l’erreur à la réception. Dans le nettoyage, appelez `controleur.abort()`. Ignorez toute réponse après annulation. Vérifiez le test de la liste.
4. **Le détail, dans le même fichier**. Remplacez la recherche dans le tableau par `api.lireFormation(id, controleur.signal)`. Qu’est-ce qui doit relancer cet effet ? Gardez `api` et `id` dans les dépendances. Rangez le résultat avec l’identifiant demandé, par exemple `{ id, etat }`. Au rendu, renvoyez `{ statut: 'chargement' }` tant que le résultat appartient à un autre id ou qu’aucune réponse n’est arrivée. Essayez de passer de A à B avant que A réponde. Quel signal est annulé ? Quelle fiche reste affichée ?
5. **`pages/FormationDetailPage.tsx`** : sur une 404, l'API répond « Enregistrement introuvable », un message qui n'est pas fait pour l'utilisateur. Si l'erreur est une `HttpError` de statut 404 (`etat.erreur instanceof HttpError && etat.erreur.status === 404`), affichez « Formation introuvable. » ; sinon « Erreur : » suivi du message.

## 4. Vérifiez

À l'écran d'abord : la liste et le détail s'affichent comme avant, après un bref « Chargement… ». Dans l'onglet Réseau, les appels `/kinto/…` apparaissent. L'adresse `/formations/initiale/bts/inconnue` affiche « Formation introuvable. ».

Puis les tests du terminal 2 : le TP est fini quand les 7 tests de `tp4-hook-contexte` sont verts **et** que `npm run lint -w fil-rouge` ne signale rien.

**Dans votre code** : quels contextes existent (cherchez `createContext`) ? Qui les fournit, qui les lit ? Quels hooks maison (`export function use`) ? Partagent-ils une logique, ou un état ? Comment vos tests remplacent-ils une dépendance ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp4-bonus`

**Hors ligne** : `hooks/useEnLigne.ts` renvoie `navigator.onLine` et se met à jour sur les événements `online` et `offline` de `window`, avec `useSyncExternalStore`. L'en-tête, déjà branché, affiche alors « Hors ligne : … ». Pour essayer à la main : onglet Réseau, « Hors connexion ».

Pour aller plus loin (sans test, pas dans le corrigé), dans `components/ListeFiltrable.tsx`, avec les hooks de ce matin :

1. **`useRef`** : « Réinitialiser » remet le curseur dans le champ « Rechercher » (une ref sur l'`<input>`, puis `ref.current?.focus()`).
2. **`useReducer`** : les quatre façons de changer les filtres (texte, mode, publiées, réinitialiser) deviennent des actions d'un reducer, testable sans React.
