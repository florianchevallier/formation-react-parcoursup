# TP4b · Les filtres dans l'URL

Un TP de plus, pour ceux qui ont fini le TP4 en avance.

**À la fin du TP** : les filtres de la liste sont rangés dans l'adresse de la page. Tapez « toulouse » et choisissez « Formation initiale » : l'adresse devient `/formations?q=toulouse&mode=initiale`. Copiez-la dans un autre onglet ou appuyez sur F5 : la liste revient filtrée, les champs remplis.

Ici, la page ouverte directement à l'adresse `/formations?q=toulouse&mode=initiale` :

![La liste filtrée par l'URL attendue à la fin du TP4b](tp4b-attendu.png)

**Ce que vous apprenez** : faire de l'URL la source de vérité avec `useSearchParams()` de React Router, et l'enfermer dans un hook personnalisé qui a la même forme que `useState`.

## 1. Lancez l'application

```bash
git switch tp-4b-debut
npm run fil-rouge                                    # terminal 1
npm test -w fil-rouge -- tp4b-filtres-url --watch    # terminal 2
```

Ouvrez http://localhost:5173/formations. Vous retrouvez la fin du TP4 (corrigé, bonus compris). Tapez « toulouse », puis F5 : la recherche est perdue, elle ne vivait que dans un state.

Les 5 tests du terminal 2 sont rouges.

## 2. Où vous travaillez

Un seul fichier :

```
components/ListeFiltrable.tsx    appelle déjà const [filtres, setFiltres] = useFiltresUrl() (vous n'y touchez pas)
  ↓
hooks/useFiltresUrl.ts           ← le hook : lire et écrire les filtres dans l'URL
```

Au départ, `useFiltresUrl()` renvoie simplement un `useState` : l'appli marche comme au TP4. Le hook a la même forme que `useState`, `[filtres, changerFiltres]` : quand vous changez son contenu, `ListeFiltrable` ne voit pas la différence.

Les paramètres d'URL :

| Paramètre | Filtre | Exemple |
|---|---|---|
| `q` | le texte cherché | `q=toulouse` |
| `mode` | `initiale` ou `apprentissage` (absent : tous) | `mode=apprentissage` |
| `publiees` | `oui` si « Publiées seulement » est cochée | `publiees=oui` |

## 3. À faire

Dans **`hooks/useFiltresUrl.ts`**, remplacez le `useState` par l'URL :

1. `const [searchParams, setSearchParams] = useSearchParams()` (importé de `react-router`). `searchParams` est un [`URLSearchParams`](https://developer.mozilla.org/fr/docs/Web/API/URLSearchParams) : `searchParams.get('q')` renvoie la valeur, ou `null` si le paramètre est absent.
2. **Lecture** : construisez l'objet `filtres` à chaque rendu, à partir de `searchParams` :
   - `texte` : le paramètre `q`, ou `''` s'il est absent (`?? ''`) ;
   - `mode` : le paramètre `mode` s'il vaut `'initiale'` ou `'apprentissage'`, sinon `'tous'`. N'importe qui peut taper `?mode=distanciel` dans la barre d'adresse : vérifiez la valeur, un `as` ne vérifie rien ;
   - `publieesSeulement` : le paramètre `publiees` vaut `'oui'`.
3. **Écriture** : une fonction `changerFiltres(nouveaux: Filtres)` construit un `new URLSearchParams()`, n'y met que les filtres actifs (`params.set('q', ...)` si le texte n'est pas vide, et ainsi de suite), puis appelle `setSearchParams(params, { replace: true })`.
4. Renvoyez `[filtres, changerFiltres] as const`.

**La contrainte** : plus de `useState` pour les filtres. L'URL est la seule source de vérité : la lire suffit, la recopier dans un state créerait deux vérités à garder d'accord.

**Pourquoi `replace: true`** : sans lui, chaque lettre tapée ajoute une entrée à l'historique du navigateur, et il faut cliquer huit fois sur Retour pour quitter la page après avoir tapé « toulouse ».

## 4. Vérifiez

À l'écran : ouvrez http://localhost:5173/formations?q=toulouse&mode=initiale, la page doit ressembler à l'image ci-dessus. Changez les filtres et regardez l'adresse changer. F5 : rien n'est perdu. Cliquez sur une formation, puis sur Retour : la liste revient avec ses filtres. « Réinitialiser » ramène l'adresse à `/formations`.

Puis les tests : `npm test -w fil-rouge -- tp4b-filtres-url`. Le TP est fini quand les 5 tests passent, que les tests du TP2 restent verts (`npm test -w fil-rouge -- tp2`) et que le lint est propre (`npm run lint -w fil-rouge`).

**Dans votre code** : quels écrans ont des filtres, un tri, une pagination ou un onglet actif ? Survivent-ils à F5 ? Peut-on envoyer le lien à un collègue ?
