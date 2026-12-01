# TP5 · Un FetchWrapper typé, avec le jeton Bearer

**À la fin du TP** : à l'écran, rien ne change : une formation inconnue affiche toujours « Formation introuvable. ». La différence est dans les coulisses : tous les appels de l'appli passent par votre client HTTP, qui envoie le jeton quand il y en a un et transforme chaque réponse d'erreur (404, 401…) en erreur qui porte son statut. Les 10 tests du TP5 passent au vert.

Les 10 tests du TP5 au vert :

![La sortie des tests TP5, les 10 tests au vert](tp5-attendu.png)

**Ce que vous apprenez** : écrire le client HTTP par lequel passent tous les appels de l'appli. Il ajoute les en-têtes et le jeton, et transforme toute réponse d'erreur en `HttpError`, qui transporte le statut.

## 1. Lancez l'application et les tests

```bash
git stash                 # met votre TP4 de côté, sinon git refuse de changer de branche
git switch tp-5-debut
npm run fil-rouge                                   # terminal 1
npm test -w fil-rouge -- tp5-fetch-wrapper --watch  # terminal 2
```

Ouvrez http://localhost:5173/formations. L'appli est celle d'hier soir : la liste et le détail viennent de l'API simulée. Elle marche déjà, parce qu'une version minimale du FetchWrapper est fournie. Ce TP ne change rien à l'écran : **c'est le terminal des tests qui vous dit où vous en êtes**. Au départ, 6 tests sur 10 sont rouges.

## 2. Où vous travaillez

Un seul fichier : `fil-rouge/src/api/fetchWrapper.ts`.

```
pages/FormationDetailPage.tsx   affiche chargement, données ou erreur
  ↓ useFormation(id)
hooks/formations.ts             l'état du chargement et l'annulation (TP4)
  ↓ api.lireFormation(id)
api/formations.ts               connaît les adresses de l'API (Kinto)
  ↓ http.get(chemin)
api/fetchWrapper.ts             ← vous êtes ici : en-têtes, jeton, erreurs
  ↓ fetch()
la fausse API (MSW), dans le navigateur
```

Au départ, le fichier contient :

- la classe `HttpError` (statut, message, corps de la réponse), **déjà écrite** ;
- un `get` minimal : il n'envoie aucun en-tête, et il plante si la réponse d'erreur n'est pas du JSON ;
- un `patch` qui lève « TODO TP5 : patch ».

`creerFetchWrapper` reçoit l'adresse de l'API et une **fonction** `lireJeton`, pas le jeton lui-même : le jeton change toutes les deux minutes, on le relit à chaque requête.

Il n'y a pas encore de connexion dans l'appli : `api/ApiContext.tsx` passe `() => undefined`, donc aucun jeton ne part. **Au TP6, le jeton viendra de Keycloak.** En attendant, ce sont les tests qui fournissent un jeton et vérifient l'en-tête `Authorization`.

## 3. À faire

Dans `fetchWrapper.ts` :

1. Écrivez une fonction interne `requete<T>(chemin, init)` qui fait le `fetch`. `get` et `patch` l'appellent : les règles ci-dessous s'écrivent une seule fois.
2. **En-têtes** (avec `new Headers(init.headers)`, puis `headers.set(…)`) :
   - `Accept: application/json` toujours ;
   - `Content-Type: application/json` s'il y a un corps ;
   - `Authorization: Bearer <jeton>` si `lireJeton()` renvoie un jeton. Appelez `lireJeton()` **dans** `requete`, pas une seule fois au début de `creerFetchWrapper`.
3. **`patch<T>(chemin, donnees, signal?)`** : méthode `PATCH`, corps `JSON.stringify(donnees)`.
4. **Lire le corps une seule fois** : un `204` n'a pas de corps, ne le lisez pas (`undefined`). Sinon `await reponse.json().catch(() => undefined)` : un corps qui n'est pas du JSON (une page « Bad Gateway » en texte) ne doit pas masquer le statut.
5. **Si `!reponse.ok`** : levez `new HttpError(reponse.status, message, corps)`, avec le `message` de l'API s'il existe, sinon `reponse.statusText`. Sinon, renvoyez le corps typé : `return corps as T`.
6. Le `signal` de l'appelant doit toujours arriver jusqu'à `fetch` : c'est lui qui annule la requête quand on change de page (TP4).

Rappel : `fetch` ne lève **pas** d'exception sur un 404 ou un 500. Il ne rejette que si le réseau est coupé. C'est à vous de regarder `reponse.ok`.

## 4. Vérifiez

Dans le terminal des tests : les 10 tests sont verts. Ce qu'ils vérifient :

- le Bearer est envoyé quand il y a un jeton, et relu à chaque requête ;
- le PATCH part en JSON, avec son `Content-Type` ;
- une erreur 404, 502 ou 401 devient une `HttpError` avec le bon statut ;
- la fausse API refuse un PATCH sans jeton (401 « Jeton manquant ») et l'accepte avec un Bearer.

Puis à l'écran : http://localhost:5173/formations/initiale/bts/inconnue affiche toujours « Formation introuvable. ». C'est la page détail qui lit `erreur.status === 404` sur votre `HttpError`.

Pour **voir** le Bearer partir (facultatif) : dans `api/ApiContext.tsx`, remplacez un instant `() => undefined` par `() => 'essai'`. Ouvrez les outils de développement (F12), onglet **Réseau**, rechargez la liste, cliquez sur la requête `records` : dans les en-têtes de la requête, `Accept: application/json` et `Authorization: Bearer essai`. Remettez ensuite `() => undefined`.

**Dans votre code** : ouvrez le client HTTP de votre projet. Comment obtient-il le jeton : le reçoit-il une fois, ou le relit-il à chaque appel ? Que fait-il sur un 401 ? Les erreurs portent-elles leur statut ? Et dans `vite.config.ts`, y a-t-il un `server.proxy` (c'est lui qui évite les erreurs CORS en développement) ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp5-bonus`

1. **`post<T>(chemin, donnees, signal?)`** : comme `patch`, en `POST`.
2. **Délai maximal** : `creerFetchWrapper(url, lireJeton, { delaiMs: 5000 })` abandonne une requête trop lente (erreur `TimeoutError`) sans perdre le `signal` de l'appelant. Indices : `AbortSignal.timeout(ms)`, `AbortSignal.any([s1, s2])`.
3. **Sur un 401 : renouveler, puis rejouer** : l'option `{ surNonAutorise: async () => … }` est appelée sur un 401 (elle renouvellera le jeton au TP6) ; la requête est ensuite rejouée **une seule fois**, avec le nouveau jeton. Indice : un paramètre `rejouee = false` sur `requete`. Pourquoi une seule fois ? Écrivez la réponse en commentaire.
