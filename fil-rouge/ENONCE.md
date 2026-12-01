# TP2b · Des favoris

Un TP de plus, pour ceux qui ont fini le TP2 en avance.

**À la fin du TP** : chaque ligne du tableau a un bouton « Favori ». Un clic met la formation en favori (le bouton reste enfoncé), un second clic l'en retire. Un compteur affiche « N favori(s) », et une case « Favoris seulement » ne garde que les favoris, en plus des autres filtres.

Ici, après avoir mis « BUT Informatique » et « BUT Génie électrique » en favoris, puis coché « Favoris seulement » :

![La liste réduite aux deux favoris attendue à la fin du TP2b](tp2b-attendu.png)

**Ce que vous apprenez** : remonter un state au parent commun de deux composants, mettre à jour un tableau sans le modifier, et calculer une donnée dérivée au rendu. Toujours sans `useEffect`.

## 1. Lancez l'application

```bash
git switch tp-2b-debut
npm run fil-rouge                                 # terminal 1
npm test -w fil-rouge -- tp2b-favoris --watch     # terminal 2
```

Ouvrez http://localhost:5173. Vous retrouvez la fin du TP2 (corrigé, bonus compris) : les filtres, le compteur, la table. Pas encore de favoris.

Les 5 tests du terminal 2 sont rouges.

## 2. Où vous travaillez

Deux fichiers :

```
components/ListeFiltrable.tsx       ← le parent : les favoris (state), le compteur, la case « Favoris seulement »
  ↓ props formations (les visibles), favoris, onBasculerFavori
components/TableFormations.tsx      ← l'enfant : une colonne « Favori », un bouton par ligne
```

Qui garde les favoris ? Le bouton est dans `TableFormations`, mais le compteur et la case sont dans `ListeFiltrable`. Le state va donc dans le **parent commun**, `ListeFiltrable`. La table reçoit la liste des favoris en props et prévient le parent par une fonction, `onBasculerFavori(id)` : elle ne modifie rien elle-même.

## 3. À faire

1. **`TableFormations.tsx`** : deux props de plus, **facultatives**, pour que la table du TP1 (et ses tests) marche toujours sans elles :
   - `favoris?: string[]` : les ids des formations en favori ;
   - `onBasculerFavori?: (id: string) => void` : à appeler au clic.

   Quand `onBasculerFavori` est fourni, ajoutez une colonne « Favori » (`<th scope="col">`) et, dans chaque ligne, un `<button type="button">` « Favori » avec `aria-pressed`, qui vaut `true` si l'id de la formation est dans `favoris`. Le CSS fourni colore un bouton enfoncé.
2. **`ListeFiltrable.tsx`** : le state des favoris.
   - Deux states de plus : `favoris` (un `string[]`, vide au départ) et `favorisSeulement` (un booléen).
   - Une fonction `basculerFavori(id)` : si l'id est déjà dans `favoris`, on le retire (`favoris.filter(...)`), sinon on l'ajoute (`[...favoris, id]`). Dans les deux cas, `setFavoris` reçoit un **nouveau tableau**.
   - Passez `favoris` et `onBasculerFavori={basculerFavori}` à `TableFormations`.
   - Un `<p>` « N favori » ou « N favoris » (avec un « s » à partir de 2).
   - Une case à cocher libellée « Favoris seulement », contrôlée par `checked` et `e.target.checked`, à côté de « Publiées seulement ».
   - Quand la case est cochée, `visibles` ne garde que les formations dont l'id est dans `favoris`, après les autres filtres.

**La contrainte** : le state ne garde que les choix de l'utilisateur (les ids cochés, la case). La liste visible et les compteurs se calculent à chaque rendu. Pas de `useEffect`.

**Piège** : `favoris.push(id)` puis `setFavoris(favoris)` ne réaffiche rien. React compare l'ancien et le nouveau tableau : c'est le même objet, donc rien n'a changé pour lui.

## 4. Vérifiez

À l'écran : mettez deux formations en favoris, cochez « Favoris seulement » : la page doit ressembler à l'image ci-dessus. Tapez ensuite « médecine » dans la recherche (plus aucune ligne), puis effacez : vos favoris sont toujours là, car ils sont gardés par le parent, pas par la table.

Puis les tests : `npm test -w fil-rouge -- tp2b-favoris`. Le TP est fini quand les 5 tests passent, que tous les autres tests restent verts (`npm test -w fil-rouge`) et que le lint est propre (`npm run lint -w fil-rouge`).

**Dans votre code** : cherchez `.push(`, `.splice(` et `.sort(` appliqués à un state ou à des props. Chacun modifie le tableau en place : il faut d'abord une copie.
