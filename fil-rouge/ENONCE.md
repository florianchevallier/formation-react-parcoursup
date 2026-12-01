# TP2 · Filtrer avec un formulaire contrôlé

**À la fin du TP** : au-dessus du tableau, un champ « Rechercher » et une liste « Mode » filtrent les formations à chaque frappe. Tapez « toulouse » : il reste 3 formations, et un compteur l'affiche.

Ici, après avoir tapé « toulouse » dans le champ de recherche :

![La liste filtrée attendue à la fin du TP2](tp2-attendu.png)

**Ce que vous apprenez** : un state (`useState`), un formulaire contrôlé et une donnée dérivée, sans `useEffect`.

## 1. Lancez l'application

```bash
npm run fil-rouge
```

Ouvrez http://localhost:5173. Vous retrouvez le tableau du TP1 (corrigé, bonus compris : légende et tri par places). Il n'y a pas encore de filtre.

Dans un second terminal, les tests du TP, relancés à chaque sauvegarde :

```bash
npm test -w fil-rouge -- tp2-filtres --watch
```

## 2. Où vous travaillez

Trois fichiers, dans cet ordre :

```
mock-api/data.ts                    les 5 formations (inchangé)
  ↓ import
App.tsx                             ← étape 1 : afficher <ListeFiltrable> au lieu de <TableFormations>
  ↓ prop formations (les 5)
components/ListeFiltrable.tsx       ← étape 3 : les filtres (state), le compteur
  │  appelle filtrerFormations(formations, filtres)   ← étape 2 : components/filtrer.ts
  ↓ prop formations (les visibles)
components/TableFormations.tsx      le tableau du TP1 (inchangé)
```

Au départ :

- `filtrer.ts` contient le type `Filtres` (`texte`, `mode`) et une fonction `filtrerFormations` qui renvoie la liste sans rien filtrer.
- `ListeFiltrable.tsx` transmet la liste telle quelle à `TableFormations`.

Les données n'ont pas bougé : toujours les 5 formations de `mock-api/data.ts`, importées par `App.tsx`.

## 3. À faire

1. **`App.tsx`** : remplacez `<TableFormations formations={formationsInitiales} />` par `<ListeFiltrable formations={formationsInitiales} />` (et l'import qui va avec). À l'écran, rien ne change encore.
2. **`filtrer.ts`** : écrivez `filtrerFormations`. C'est une fonction **pure** : elle renvoie un nouveau tableau (`formations.filter(...)`) et ne modifie pas celui qu'elle reçoit. Une formation est gardée si :
   - `filtres.mode` vaut `'tous'`, ou `f.mode` est égal à `filtres.mode` ;
   - et le texte cherché apparaît dans l'intitulé, l'établissement ou la ville, sans tenir compte des majuscules ni des accents (« genie » trouve « Génie »). Pour enlever accents et majuscules : `s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()`.

   Les 4 premiers tests (`filtrerFormations`) passent : la fonction se teste seule, sans React.
3. **`ListeFiltrable.tsx`** : le formulaire contrôlé.
   - Un state : `const [filtres, setFiltres] = useState<Filtres>({ texte: '', mode: 'tous' })`.
   - Un `<label>` « Rechercher » qui contient un `<input type="search">`, avec `value={filtres.texte}` et un `onChange` qui appelle `setFiltres` avec un **nouvel objet** : `setFiltres({ ...filtres, texte: e.target.value })` (copie de `filtres`, où seul `texte` change).
   - Un `<label>` « Mode » qui contient un `<select>` (options `tous`, `initiale`, `apprentissage`), branché de la même façon sur `filtres.mode`.
   - Les deux champs dans un `<div className="filtres">` : le CSS fourni les aligne côte à côte, comme sur l'image.
   - Les formations visibles, **calculées** à chaque rendu : `const visibles = filtrerFormations(formations, filtres)`.
   - Le compteur `<p>` « N formation » ou « N formations » (avec un « s » à partir de 2), puis `<TableFormations formations={visibles} />`.

**La contrainte** : la liste visible se calcule, elle ne se stocke pas. Pas de second `useState`, pas de `useEffect`. Le lint le vérifie : `npm run lint -w fil-rouge`.

**Piège** : `filtres.texte = e.target.value` modifie l'objet sans prévenir React : rien ne se réaffiche. On donne toujours un nouvel objet à `setFiltres`.

## 4. Vérifiez

À l'écran : tapez « toulouse », la page doit ressembler à l'image ci-dessus. Choisissez ensuite « Apprentissage » dans la liste : 0 formation, aucune formation en apprentissage n'est à Toulouse.

Puis les tests : `npm test -w fil-rouge -- tp2-filtres`. Le TP est fini quand les 7 tests passent et que le lint est propre.

**Dans votre code** : cherchez `useEffect(` et repérez ceux qui ne font que recalculer une valeur à partir d'autres : ce sont des données dérivées.

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp2-bonus`

1. **Réinitialiser** : un bouton « Réinitialiser » qui remet les filtres à zéro, désactivé (`disabled`) quand aucun filtre n'est actif. « Un filtre est actif » se calcule à chaque rendu : encore une donnée dérivée.
2. **Publiées seulement** : une case à cocher libellée « Publiées seulement ». Une case se contrôle avec `checked` et `e.target.checked` (pas `value`). Le champ facultatif `publieesSeulement` de `Filtres` est pris en compte par `filtrerFormations`.
3. **Liste vide expliquée** : quand la recherche ne donne rien, « Aucune formation ne correspond à votre recherche. » à la place de la table.
4. **Écrivez un test** : dans `src/tests/tp2-bonus.test.tsx`, le dernier test est vide (`it.todo`). Écrivez-le en suivant les commentaires : tapez « tarbes » dans le champ « Rechercher », puis vérifiez qu'il ne reste que 2 lignes dans la table (l'en-tête et la formation de Tarbes). Inspirez-vous des tests au-dessus.
