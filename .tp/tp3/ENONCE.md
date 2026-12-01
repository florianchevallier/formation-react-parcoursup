# TP3 · Router le fil rouge comme votre main.tsx

**À la fin du TP** : l'appli a plusieurs pages : un menu Accueil / Formations en haut de chaque page, la liste des formations à l'adresse `/formations`, une page de détail par formation et une page « Page introuvable » pour les adresses inconnues.

![La liste des formations sous le menu Accueil / Formations, à l'adresse /formations](tp3-attendu.png)

Le menu reste en haut de toutes les pages. Un clic sur un intitulé ouvre son détail, à l'adresse `/formations/initiale/but/f3` par exemple. Une adresse inconnue affiche « Page introuvable ».

**Ce que vous apprenez** : passer d'une page unique à une appli à plusieurs pages, avec le routeur de React Router 8 : un layout commun, une page par URL, des paramètres dans l'URL, des pages chargées à la demande et une page 404.

## 1. Lancez l'application

```bash
git switch tp-3-debut
npm run fil-rouge                              # terminal 1
npm test -w fil-rouge -- tp3-routage --watch   # terminal 2
```

Ouvrez http://localhost:5173. Vous retrouvez la fin du TP2 : le titre « Formations », les filtres et le tableau, sur une seule page. Il n'y a pas encore de routeur : `/formations` ou `/nimporte/quoi` affichent exactement la même chose.

Les 6 tests du terminal 2 sont rouges : c'est normal.

## 2. Où vous travaillez

L'appli a grandi : les pages sont arrivées, **déjà écrites**. Il manque ce qui les relie à l'URL.

```
main.tsx                       ← affiche <App /> ; il affichera le routeur
router.tsx                     ← quelle URL affiche quelle page (à écrire)
App.tsx                        ← affiche la liste ; deviendra le layout : en-tête + page courante
  components/EnTete.tsx           le menu Accueil / Formations (prêt)
  pages/AccueilPage.tsx           l'accueil (prêt)
  pages/FormationsPage.tsx        le titre et la liste filtrable, ce qu'affiche App aujourd'hui (prêt)
  pages/FormationDetailPage.tsx ← le détail d'une formation : il lit toujours 'f1'
  pages/NotFoundPage.tsx          la page 404 (prête)
  pages/ErrorPage.tsx             la page d'erreur (prête)
components/TableFormations.tsx ← l'intitulé est du texte ; il deviendra un lien
```

Les pages lisent les formations par deux hooks, `useFormations()` et `useFormation(id)`, dans `hooks/formations.ts`. Pour l'instant, ils renvoient le tableau de `mock-api/data.ts`, en clair. Ils renvoient un **état** plutôt que les données seules : `{ statut: 'succes', donnees }`, ou `{ statut: 'erreur', erreur }` si l'id n'existe pas. Au TP4, ces hooks chargeront les données depuis l'API, et l'état pourra aussi valoir `{ statut: 'chargement' }`. Les pages, elles, ne changeront pas.

## 3. À faire

1. **`router.tsx`** : sous la route racine `path="/"` (élément `<App />`, `errorElement={<ErrorPage />}`), les routes enfants :
   - `index` : `<AccueilPage />` ;
   - `formations` : `<FormationsPage />` (sans `/` devant : le chemin d'une route enfant est relatif) ;
   - `formations/:mode/:type/:id` : `<FormationDetailPage />` ;
   - `*` : `<NotFoundPage />`.
2. **`main.tsx`** : remplacez `<App />` par `<RouterProvider router={router} />`, importé de `react-router/dom`.
3. **`App.tsx`** : App devient le layout. Elle affiche `<EnTete />`, puis un `<main>` qui contient `<Outlet />` (la page de l'URL courante) dans un `<Suspense fallback={<p>Chargement de la page…</p>}>`. Le titre et la liste partent : `FormationsPage` les affiche déjà.
4. **`TableFormations.tsx`** : l'intitulé devient un `<Link>` vers `/formations/:mode/:type/:id`, par exemple `/formations/initiale/but/f3`.
5. **`FormationDetailPage.tsx`** : lisez l'id dans l'URL avec `useParams()` et passez-le à `useFormation` à la place de `'f1'`.
6. **Pages à la demande** : dans `router.tsx`, chargez la liste et le détail avec `lazy(() => import('./pages/FormationsPage'))`. Le `<Suspense>` d'App affiche « Chargement de la page… » pendant le téléchargement.

Tout vient de `react-router` (`Route`, `Outlet`, `Link`, `useParams`…), sauf `RouterProvider`, qui vient de `react-router/dom`. Il n'y a plus de `react-router-dom` en version 8.

## 4. Vérifiez

À l'écran d'abord : cliquez sur « Formations », puis sur un intitulé, puis sur « Retour à la liste ». Tapez une adresse inconnue : la page 404 s'affiche, avec le menu au-dessus. Ouvrez l'onglet Réseau des outils du navigateur, rechargez l'accueil, puis cliquez sur « Formations » : un fichier JavaScript de plus arrive, celui de la page lazy.

Puis les tests du terminal 2 : le TP est fini quand les 6 tests de `tp3-routage` sont verts.

**Dans votre code** : relisez votre `main.tsx` ligne à ligne. Quelle route porte le layout, laquelle porte l'`errorElement` ? Quelles pages sont lazy, et quel `Suspense` les attend ? Où vont les adresses inconnues ? Votre `RouterProvider` vient-il de `react-router/dom` ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp3-bonus`

1. **La 404 rappelle l'adresse** : `NotFoundPage` affiche « Aucune page à l’adresse /nimporte/quoi. », avec `useLocation()`.
2. **Une erreur dans le détail garde l'en-tête** : le test simule des données qui ne respectent pas leur type (`motsCles: null`), et le détail plante pendant le rendu. Aujourd'hui, la page d'erreur remplace tout, menu compris. Où mettre un second `errorElement` pour que le menu reste ?
3. **Un mode inconnu est une 404** : `/formations/distanciel/but/f3` affiche la page introuvable. `useParams()` renvoie des `string | undefined` sans rien vérifier : contrôlez `mode` vous-même. Attention à la règle des hooks : pas de `return` avant un hook.

Pour aller plus loin (sans test, pas dans le corrigé) : rangez le filtre « Mode » dans l'URL (`/formations?mode=apprentissage`) avec `useSearchParams()` dans `ListeFiltrable.tsx`, pour qu'un filtre se partage par lien.
