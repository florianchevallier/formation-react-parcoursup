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

5 des 6 tests du terminal 2 sont rouges. « Formation introuvable. » est déjà vert : il doit le rester.

## 2. Où vous travaillez

```
main.tsx                    ← démarre la fausse API ; doit fournir l'API à toute l'appli
api/ApiContext.tsx          ← le contexte : ApiProvider (fournit) et useApi() (lit)
  api/formations.ts            les appels : listerFormations, lireFormation… (prêt)
  api/fetchWrapper.ts          fetch, JSON et HttpError, en version simple (prêt, le TP5 l'améliore)
hooks/useChargement.ts      ← le hook générique : charger, annuler, renvoyer l'état
hooks/formations.ts         ← useFormations() et useFormation(id) : du tableau à l'API
pages/FormationDetailPage   ← un message clair sur une 404
```

`hooks/useChargement.ts` contient déjà le type de l'état, celui que les pages lisent depuis le TP3 :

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
3. **`hooks/useChargement.ts`** : `useChargement(cle, charger)` lance `charger(signal)` quand `cle` change, et renvoie l'état.
   - un `useState` garde le résultat ; un `useEffect`, qui dépend de `cle`, appelle `charger` et range le résultat (succès ou erreur) ;
   - l'effet crée un `AbortController`, passe `controleur.signal` à `charger`, et appelle `controleur.abort()` dans son nettoyage : la requête d'un ancien id est annulée ;
   - une erreur qui vient de l'annulation (`controleur.signal.aborted`) ne s'affiche pas.
4. **`hooks/formations.ts`** : dans chaque hook, `const api = useApi()`, puis `useChargement('formations', (signal) => api.listerFormations(signal))` ; pour le détail, une clé qui contient l'id (`` `formation/${id}` ``) et `api.lireFormation(id, signal)`. Supprimez le tableau statique.
5. **`pages/FormationDetailPage.tsx`** : sur une 404, l'API répond « Enregistrement introuvable », un message qui n'est pas fait pour l'utilisateur. Si l'erreur est une `HttpError` de statut 404 (`etat.erreur instanceof HttpError && etat.erreur.status === 404`), affichez « Formation introuvable. » ; sinon « Erreur : » suivi du message.

**Deux indices** pour `useChargement`, car le lint (`npm run lint -w fil-rouge`) doit rester propre :

- Il refuse un `setState` direct dans le corps de l'effet (règle `react-hooks/set-state-in-effect`), donc pas de `setResultat({ statut: 'chargement' })` au début de l'effet. Mémorisez la `cle` avec le résultat : `{ cle, etat }`. Pendant le rendu, un résultat d'une autre clé vaut « chargement ».
- Il demande d'ajouter `charger` aux dépendances de l'effet. Ne le faites pas : `charger` est une nouvelle fonction à chaque rendu, l'effet tournerait en boucle. Appelez-la à travers `useEffectEvent(charger)`, vu ce matin.

## 4. Vérifiez

À l'écran d'abord : la liste et le détail s'affichent comme avant, après un bref « Chargement… ». Dans l'onglet Réseau, les appels `/kinto/…` apparaissent. L'adresse `/formations/initiale/bts/inconnue` affiche « Formation introuvable. ».

Puis les tests du terminal 2 : le TP est fini quand les 6 tests de `tp4-hook-contexte` sont verts **et** que `npm run lint -w fil-rouge` ne signale rien.

**Dans votre code** : quels contextes existent (cherchez `createContext`) ? Qui les fournit, qui les lit ? Quels hooks maison (`export function use`) ? Partagent-ils une logique, ou un état ? Comment vos tests remplacent-ils une dépendance ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp4-bonus`

1. **Réessayer** : `useChargement` renvoie aussi `recharger()`, qui relance le chargement (l'état repasse par « chargement »). Indice : un numéro d'essai qui entre dans la clé, incrémenté avec la forme fonctionnelle `setEssai((e) => e + 1)`.
2. **Hors ligne** : `hooks/useEnLigne.ts` renvoie `navigator.onLine` et se met à jour sur les événements `online` et `offline` de `window`, avec `useSyncExternalStore`. L'en-tête, déjà branché, affiche alors « Hors ligne : … ». Pour essayer à la main : onglet Réseau, « Hors connexion ».

Pour aller plus loin (sans test, pas dans le corrigé), dans `components/ListeFiltrable.tsx`, avec les hooks de ce matin :

3. **`useRef`** : « Réinitialiser » remet le curseur dans le champ « Rechercher » (une ref sur l'`<input>`, puis `ref.current?.focus()`).
4. **`useReducer`** : les quatre façons de changer les filtres (texte, mode, publiées, réinitialiser) deviennent des actions d'un reducer, testable sans React.
5. **`useDeferredValue`** : la saisie reste fluide même si le tableau est lent à afficher. Ralentissez `TableFormations` exprès pour voir la différence, puis mesurez au Profiler.
