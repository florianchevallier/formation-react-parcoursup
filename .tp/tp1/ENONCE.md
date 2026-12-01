# TP1 · Afficher la liste des formations

**À la fin du TP** : la page affiche le tableau des 5 formations, une ligne par formation : intitulé, établissement, ville, nombre de places et statut. La seule formation en brouillon, BUT Génie électrique à Tarbes, affiche « Brouillon » ; les quatre autres, « Publiée ».

![Le tableau des 5 formations attendu à la fin du TP1](tp1-attendu.png)

**Ce que vous apprenez** : écrire votre premier composant à partir de props typées, avec une liste, des `key` et un affichage sous condition.

## 1. Lancez l'application

```bash
npm run fil-rouge
```

Ouvrez http://localhost:5173. La page affiche le titre « Formations » et une seule ligne : « TODO TP1 : 5 formations à afficher ». Les données sont déjà là : il ne manque que leur affichage.

Laissez ce terminal ouvert : à chaque sauvegarde, la page se met à jour toute seule.

## 2. Où vous travaillez

L'application tient en trois fichiers. Vous n'en modifiez qu'un : `fil-rouge/src/components/TableFormations.tsx`.

```
mock-api/data.ts                  les 5 formations, écrites en clair (tableau formationsInitiales)
  ↓ import
fil-rouge/src/App.tsx             le titre, puis <TableFormations formations={formationsInitiales} />
  ↓ prop formations
components/TableFormations.tsx    ← vous êtes ici : afficher la liste
```

**Les 5 formations** sont dans `mock-api/data.ts`, à la racine du dépôt (ouvrez-le : c'est un simple tableau). `App.tsx` les importe et les passe à `TableFormations` dans la prop `formations`. Au TP4, elles viendront d'une API ; le composant, lui, ne changera pas.

Au départ, `TableFormations` renvoie juste un paragraphe « TODO ». Une formation ressemble à ceci (type `Formation` : survolez-le dans VS Code pour voir tous les champs) :

```ts
{ id: 'f1', mode: 'initiale', type: 'bts',
  intitule: 'BTS Services informatiques aux organisations',
  etablissement: 'Lycée des Remparts', ville: 'Toulouse',
  places: 32, statut: 'publiee', … }
```

## 3. À faire

Dans `TableFormations.tsx`, remplacez le paragraphe « TODO » par :

1. Une `<table>` avec un en-tête : un `<thead>`, une ligne `<tr>`, et 5 cellules `<th scope="col">` : Intitulé, Établissement, Ville, Places, Statut.
2. Un `<tbody>` avec une ligne `<tr>` par formation : `formations.map((f) => <tr key={f.id}>…</tr>)`. La `key` est l'identifiant de la formation, pas sa position dans le tableau.
3. Dans chaque ligne, 5 cellules `<td>` : `f.intitule`, `f.etablissement`, `f.ville`, `f.places`, et le statut.
4. Le statut s'affiche « Publiée » quand `f.statut` vaut `'publiee'`, sinon « Brouillon ».
5. Si la liste est vide, le composant renvoie `<p>Aucune formation.</p>`, sans table. Un `if` avant le `return` de la table suffit.

## 4. Vérifiez

À l'écran d'abord : le tableau doit ressembler à l'image ci-dessus.

Puis dans un second terminal :

```bash
npm test -w fil-rouge -- tp1-liste
```

Les tests vérifient aussi ce que l'œil ne voit pas : les `key` (sans elles, React écrit une erreur dans la console du navigateur), les `scope="col"`, le cas de la liste vide. Le TP est fini quand les 5 tests passent.

**Dans votre code** : ouvrez un composant de liste de votre projet. D'où viennent ses props ? Quelle `key` utilise-t-il ?

## Bonus (si vous avez fini)

À l'écran : une légende au-dessus du tableau, et un bouton « Places » dans l'en-tête qui trie les lignes.

Tests : `npm test -w fil-rouge -- tp1-bonus`

1. **Légende** : une `<caption>` « 5 formations · 222 places ». Le total se calcule à chaque rendu avec `reduce` (une donnée dérivée), ce n'est pas un state.
2. **Tri par places** : le libellé « Places » de l'en-tête devient un `<button>`. Premier clic : tri décroissant, puis croissant. Le sens du tri est un state (`useState`). Le `<th>` porte `aria-sort` (`none`, `descending`, `ascending`).
3. **Sans toucher aux props** : trier une copie (`[...formations]` puis `sort`, ou directement `toSorted`). `sort` seul trie en place et modifierait le tableau reçu. Le troisième test le vérifie.

Astuce : le `useState` du tri se déclare **avant** le `return` de la liste vide (règle des hooks : toujours appelés, dans le même ordre).
