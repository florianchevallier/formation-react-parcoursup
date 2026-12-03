# TP5 · Charger les formations à la main

**Le résultat** : la même liste qu'hier, chargée par votre propre `fetch`. Si l'API répond une erreur, l'écran l'affiche : « Erreur : HTTP 404 ».

**Ce que vous apprenez** : faire un appel API dans un composant, avec trois outils : `useState` garde la réponse, `useEffect` lance l'appel, `fetch` le fait. Et tester `reponse.ok`, parce que `fetch` ne lève **pas** d'exception sur un 404 ou un 500.

## 1. Lancez l'application

```bash
git stash              # met votre TP4 de côté, sinon git refuse de changer de branche
git switch tp-5-debut
npm run fil-rouge
```

Ouvrez http://localhost:5173/formations : la liste s'affiche, chargée par `useFormations()` (le TP d'hier). C'est cet appel que vous remplacez.

## 2. Où vous travaillez

Deux fichiers, l'un après l'autre : `fil-rouge/src/pages/FormationsPage.tsx`, puis `fil-rouge/src/pages/FormationDetailPage.tsx`.

L'adresse de l'API (même forme que Kinto) :

```
/kinto/v1/buckets/catalogue/collections/formations/records
```

Kinto range la liste dans un champ `data` : `{ "data": [ … ] }`.

## 3. À faire

1. Dans `FormationsPage.tsx`, remplacez `useFormations()` par deux `useState` (`formations`, `erreur`) et un `useEffect` :

   ```tsx
   import { useEffect, useState } from 'react'
   import type { Formation } from '../types'

   const URL_FORMATIONS = '/kinto/v1/buckets/catalogue/collections/formations/records'

   // dans le composant :
   const [formations, setFormations] = useState<Formation[]>()
   const [erreur, setErreur] = useState<Error>()

   useEffect(() => {
     fetch(URL_FORMATIONS)
       .then((reponse) => {
         if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`)
         return reponse.json()
       })
       .then((corps) => setFormations(corps.data))
       .catch((e: Error) => setErreur(e))
   }, [])
   ```

2. Le rendu affiche un des trois états : l'erreur (`<p role="alert">Erreur : {erreur.message}</p>`), sinon « Chargement… », sinon `<ListeFiltrable formations={formations} />`. L'erreur d'abord : en cas d'erreur, vous n'avez pas de formations non plus.
3. Testez `reponse.ok` : ajoutez `/zzz` au bout de l'adresse du `fetch`. L'écran doit afficher « Erreur : HTTP 404 ». Puis remettez l'adresse.
4. **Le même dans `FormationDetailPage.tsx`** : remplacez `useFormation(id)` par le même trio. L'adresse : `` `${URL_FORMATIONS}/${id}` ``, avec `[id]` dans les dépendances de l'effet (une autre formation, un autre appel). Le rendu : `if (erreur) return <p role="alert">Erreur : {erreur.message}</p>`, puis `if (!f) return <p>Chargement…</p>` (gardez le nom `f` : le rendu s'en sert, `const [f, setFormation] = useState<Formation>()`). Supprimez l'import de `HttpError` et le bloc « introuvable » : `fetch` lève une simple `Error`. Plus aucune page n'utilise `useFormations` ni `useFormation`.

## 4. Fini quand

- http://localhost:5173/formations affiche la liste, comme hier ;
- la page d'une formation (cliquez sur BUT Informatique) s'affiche, avec son propre `fetch` ;
- avec `/zzz` au bout de l'adresse du `fetch`, l'écran affiche « Erreur : HTTP 404 », et pas « Chargement… » pour toujours ;
- facultatif, les deux tests du TP5 sont verts : `npm test -w fil-rouge -- tp5`.

Pièges fréquents : `setFormations(corps)` au lieu de `corps.data` (« formations.filter is not a function ») ; le `[]` oublié à la fin de l'effet (l'onglet Réseau défile sans fin).

**Dans votre code** : cherchez un `fetch` dans votre projet. Qui teste `reponse.ok` ? Qui ajoute le jeton ?

## Bonus (si vous avez fini)

1. **Factoriser** : les deux pages répètent le même `fetch`. Partez de `tp-5-milieu` (`git stash`, puis `git switch tp-5-milieu`) : les deux pages y sont faites, et la couche d'hier (ApiContext, l'ancien fetchWrapper) est retirée. Rangez le `fetch` une fois :
   - `api/fetchWrapper.ts` : une fonction `requete<T>(chemin, init, jeton?)` qui fait le `fetch` (adresse de base, en-tête `Content-Type`, `Authorization: Bearer` s'il y a un jeton), lève une `Error` si `!reponse.ok` (le `message` du corps, sinon `HTTP <statut>`), et renvoie `corps.data` ;
   - `api/useApi.ts` : un hook qui renvoie `{ get, patch }`, deux petites fonctions qui appellent `requete` (dans un `useMemo`, pour que l'objet ne change pas à chaque rendu) ;
   - dans les pages : `const api = useApi()`, puis `api.get<Formation[]>('/formations/records').then(setFormations).catch(setErreur)`, avec `[api]` en dépendances.
2. **Un bouton « + 1 place »** sur BUT Informatique (`f3`) : un `PATCH` au clic, avec `fetch` à la main, corps `{ data: { places: 121 } }`. Sans jeton, la fausse API répond 401 « Jeton manquant ». Avec l'en-tête `Authorization: 'Bearer essai'`, elle répond 200 et renvoie la formation à 121 places : mettez-la dans le state.
