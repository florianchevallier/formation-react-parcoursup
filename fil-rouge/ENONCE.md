# TP7 · Modifier une formation : deux GET, un formulaire, un PATCH

**À la fin du TP** : connecté en `gestionnaire`, « Modifier » sur BUT Informatique ouvre un formulaire prérempli. Un intitulé trop court (« BUT ») est refusé avec un message en français ; passez à 150 places et enregistrez : retour au détail, qui affiche 150.

![À gauche, le formulaire refuse un intitulé trop court, en français ; à droite, le détail après enregistrement : 150 places, description mise en forme](tp7-attendu.png)

**Ce que vous apprenez** : afficher un formulaire RJSF dont la description (le schéma) vient de l'API, comme vos schémas Kinto, le valider en français et l'enregistrer. Autour du formulaire, ce sont les appels du TP5, avec `useApi()` : charger dans un effet, puis enregistrer avec un `PATCH` au clic.

## 1. Lancez l'application et les tests

Keycloak doit tourner (vu au TP6) : dans un terminal, `cd keycloak`, puis `docker compose up`.

```bash
git stash                                             # met votre TP6 de côté
git switch tp-7-debut
npm run fil-rouge                                     # terminal 1
npm test -w fil-rouge -- tp7-formulaire-rjsf --watch  # terminal 2
```

Ouvrez http://localhost:5173, connectez-vous en `gestionnaire` / `gestionnaire`, ouvrez « BUT Informatique » et cliquez sur « Modifier » : la page d'édition est provisoire, « Modifier la formation f3 · TODO TP7 : le formulaire ». C'est votre point de départ.

## 2. Où vous travaillez

Deux fichiers :

```
pages/FormationEditionPage.tsx   ← paliers 1, 3 et 4 : charger, enregistrer, afficher l'échec
formulaires/FormationForm.tsx    ← palier 2 : le formulaire RJSF en français
```

Les appels passent par `useApi()` (`api/useApi.ts`), écrit au TP5 : `api.get(chemin)` renvoie directement le champ `data` de Kinto, `api.patch(chemin, donnees)` envoie `{ data: donnees }` avec le jeton de la session, et une réponse refusée lève une `Error` qui porte le message de l'API. Les chemins :

```
/formations/records/${id}       la formation
/schemas/records/formation      le schéma du formulaire
```

Le schéma arrive sous la forme `{ id, schema, uiSchema }` (type `SchemaFormulaire` de `types.ts` ; fausse API : `mock-api/data.ts`, `schemaFormation`). Le **schéma** (JSON Schema) dit quoi saisir : les champs, leur type, les règles (intitulé de 5 caractères au moins, places entre 1 et 500). Le **uiSchema** dit comment l'afficher : l'ordre, des boutons radio pour le statut, une zone de texte pour la description.

## 3. À faire : quatre paliers, un test vert à chaque palier

Ne passez au palier suivant que quand son test est vert.

1. **Afficher** (`FormationEditionPage.tsx`) : `const api = useApi()`, deux `useState` (`formation`, `formulaire`) et deux `useEffect` :
   - `` api.get<Formation>(`/formations/records/${id}`).then(setFormation) ``, avec `[api, id]` en dépendances ;
   - `api.get<SchemaFormulaire>('/schemas/records/formation').then(setFormulaire)`, avec `[api]` ;
   - tant que l'un des deux manque : « Chargement… » ; sinon `<h1>Modifier « intitulé »</h1>` puis `<FormationForm schema={formulaire.schema} uiSchema={formulaire.uiSchema} formData={formation} onSubmit={() => {}} />`.

   Test : « construit le formulaire à partir du schéma de l'API, prérempli ». Le formulaire s'affiche en anglais, avec un bouton « Submit » : c'est normal.
2. **En français** (`FormationForm.tsx`) :
   - un validateur `customizeValidator({}, localizeFr)` (de `@rjsf/validator-ajv8` et `ajv-i18n/localize/fr`), créé **une fois**, hors du composant ;
   - le bouton « Enregistrer » : passez à `<Form>` une copie complétée du uiSchema reçu, `{ ...uiSchema, 'ui:submitButtonOptions': { submitText: 'Enregistrer' } }` (une prop ne se modifie pas : le lint refuse) ;
   - `noHtml5Validate`, sinon le navigateur vérifie avant RJSF, avec ses propres bulles.

   Test : « affiche les erreurs de validation en français et n'envoie rien ».
3. **Enregistrer** (`FormationEditionPage.tsx`) : `async function enregistrer(modifiee: Formation)`, passée en `onSubmit` :
   - `` await api.patch(`/formations/records/${id}`, modifiee) `` : `useApi` y ajoute le jeton de Keycloak ;
   - puis retour au détail : `navigate('..', { relative: 'path' })` (sans `relative: 'path'`, on arrive sur l'accueil).

   Test : « enregistre avec le jeton puis revient au détail mis à jour ».
4. **L'échec** : un `try/catch` autour du `patch` et du `navigate`. Dans le `catch`, `setErreur((e as Error).message)` : le message (« Droits insuffisants ») vient de l'API. Affichez au-dessus du formulaire `<p role="alert">Enregistrement impossible : {erreur}</p>`.

   Test : « affiche l'erreur de l'API si l'enregistrement échoue ».

## 4. Fini quand

Les **4 tests du formulaire** sont verts (`tp7-formulaire-rjsf`), et à l'écran : en gestionnaire, BUT Informatique → Modifier. Tapez « BUT » dans l'intitulé et enregistrez : l'erreur s'affiche en français. Remettez « BUT Informatique », 150 places, enregistrez : retour au détail avec 150.

Les 3 autres tests du fichier (le HTML de la description) sont ceux du bonus 0.

**Dans votre code** : `grep -rn "uiSchema\|customizeValidator\|localize\|dangerouslySetInnerHTML" src`. Où sont chargés vos schémas ? Chaque `dangerouslySetInnerHTML` passe-t-il par DOMPurify ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp7-bonus` (bonus 1 et 2) ; le bonus 0 fait passer les 3 tests du HTML de `tp7-formulaire-rjsf`. Corrigé des bonus : branche `tp-7-corrige-bonus` (`tp-7-corrige` s'arrête au TP).

0. **Du HTML sans danger** : sous les mots-clés de BUT Informatique, la description s'affiche **avec ses balises** (`<p>Trois parcours dès la 2<sup>e</sup> année.</p>`).
   - `components/HtmlSain.tsx` : insérez le HTML avec `dangerouslySetInnerHTML={{ __html: … }}`. Essayez d'abord **sans** assainir et ouvrez « BTS Comptabilité et gestion » (f2) une fois l'étape suivante faite : une alerte s'ouvre, c'est la faille XSS. Puis assainissez : `DOMPurify.sanitize(html)` (`import DOMPurify from 'dompurify'`). L'alerte disparaît, la mise en forme reste ;
   - `pages/FormationDetailPage.tsx` : remplacez le `<div>{f.description}</div>` par `<HtmlSain html={f.description} />`. Sur « BUT Informatique », le « e » de « 2e » passe en exposant.
1. **Règle croisée** (dans `FormationForm`) : une formation au statut `publiee` doit avoir une description. Prop `customValidate` de `<Form>` (type `CustomValidator<Formation>` de `@rjsf/utils`), message « Une formation publiée doit avoir une description. ». Attention : un champ vidé disparaît des données (`undefined`, pas `''`).
2. **Annuler** (dans `FormationEditionPage`) : un bouton « Annuler » qui revient au détail sans rien envoyer. `type="button"` : un bouton sans type, dans un formulaire, envoie le formulaire.

Pour aller plus loin (sans test) : un `.catch(setErreurChargement)` sur les deux GET pour afficher l'erreur, comme au TP5 ; « Errors » → « Erreurs » avec la prop `translateString` (`TranslatableString.ErrorsLabel`, `englishStringTranslator` pour le reste) ; `showErrorList="top"`.
