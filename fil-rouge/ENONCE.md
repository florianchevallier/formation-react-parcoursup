# TP7 · Un formulaire chargé depuis l'API, et du HTML sans danger

**À la fin du TP** : connecté en `gestionnaire`, « Modifier » sur BUT Informatique ouvre un formulaire prérempli. Un intitulé trop court (« BUT ») est refusé avec un message en français ; passez à 150 places et enregistrez : retour au détail, qui affiche 150. La description s'affiche mise en forme (« Trois parcours dès la 2e année. »), sans balises visibles, et ouvrir BTS Comptabilité et gestion ne déclenche plus d'alerte.

![À gauche, le formulaire refuse un intitulé trop court, en français ; à droite, le détail après enregistrement : 150 places, description mise en forme](tp7-attendu.png)

**Ce que vous apprenez** : afficher un formulaire RJSF dont la description (le schéma) vient de l'API, comme vos schémas Kinto, le valider en français, l'enregistrer ; et afficher le HTML saisi par les gestionnaires sans ouvrir de faille XSS.

## 1. Lancez l'application

Keycloak doit tourner (vu au TP6) : dans un terminal, `cd keycloak && docker compose up`.

```bash
npm run fil-rouge
```

Ouvrez http://localhost:5173, puis la formation « BUT Informatique ». Deux choses à remarquer au départ :

- sous les mots-clés, la description s'affiche **avec ses balises** : `<p>Trois parcours dès la 2<sup>e</sup> année.</p>` ;
- connectez-vous en `gestionnaire` / `gestionnaire` et cliquez sur « Modifier » : la page d'édition n'est qu'une page provisoire, « Modifier la formation f3 · TODO TP7 : le formulaire ».

## 2. Où vous travaillez

Quatre fichiers, dans cet ordre :

```
components/HtmlSain.tsx          ← 1. afficher du HTML assaini (petit, deux tests)
pages/FormationDetailPage.tsx    ← 2. y utiliser HtmlSain pour la description
formulaires/FormationForm.tsx    ← 3. le formulaire RJSF : validation et libellés en français
pages/FormationEditionPage.tsx   ← 4. la page : charge la formation et le schéma, enregistre
```

D'où viennent les données :

- la formation : `api.lireFormation(id, signal)`, comme au détail ;
- le schéma : `api.lireSchema('formation', signal)` renvoie `{ schema, uiSchema }`, rangés dans l'API (fausse API : `mock-api/data.ts`, `schemaFormation`). Le **schéma** (JSON Schema) dit quoi saisir : les champs, leur type, les règles (intitulé de 5 caractères au moins, places entre 1 et 500). Le **uiSchema** dit comment l'afficher : l'ordre, des boutons radio pour le statut, une zone de texte pour la description.

Au départ, `FormationForm.tsx` affiche déjà un `<Form>` RJSF minimal (validateur par défaut, en anglais). `HtmlSain.tsx` affiche le HTML comme du texte. `FormationEditionPage.tsx` est la page provisoire.

## 3. À faire

1. **`HtmlSain`** : insérez le HTML avec `dangerouslySetInnerHTML={{ __html: … }}`. Essayez d'abord **sans** assainir et ouvrez la formation « BTS Comptabilité et gestion » (f2) une fois l'étape 2 faite : une alerte s'ouvre, c'est la faille XSS. Puis assainissez : `DOMPurify.sanitize(html)` (`import DOMPurify from 'dompurify'`). L'alerte disparaît, la mise en forme reste.
2. **`FormationDetailPage`** : remplacez le `<div>{f.description}</div>` par `<HtmlSain html={f.description} />`. Sur « BUT Informatique », le « e » de « 2e » passe en exposant.
3. **`FormationForm`** :
   - messages de validation en français : `customizeValidator({}, localizeFr)` (de `@rjsf/validator-ajv8` et `ajv-i18n/localize/fr`), créé **une fois**, hors du composant ;
   - libellés de RJSF en français : prop `translateString`, au moins « Errors » → « Erreurs » (`TranslatableString.ErrorsLabel`, et `englishStringTranslator` pour le reste) ;
   - bouton « Enregistrer » : ajoutez `'ui:submitButtonOptions': { submitText: 'Enregistrer' }` au uiSchema reçu ;
   - `noHtml5Validate` (sinon le navigateur bloque l'envoi avant RJSF) et `showErrorList="top"`.
4. **`FormationEditionPage`** :
   - chargez **en parallèle** la formation et le schéma : `useChargement` (TP4) avec une fonction qui renvoie `Promise.all([api.lireFormation(…), api.lireSchema(…)])` ; affichez « Chargement… » puis l'erreur éventuelle ;
   - `<h1>Modifier « intitulé »</h1>`, puis `<FormationForm schema uiSchema formData onSubmit />` ;
   - à l'envoi : `api.modifierFormation(id, formation)` dans une transition (`useTransition`), puis retour au détail : `navigate('..', { relative: 'path' })` ;
   - en cas d'échec : `<p role="alert">Enregistrement impossible : <message></p>`.

## 4. Vérifiez

À l'écran : en gestionnaire, BUT Informatique → Modifier. Tapez « BUT » dans l'intitulé et enregistrez : l'erreur s'affiche en français, en haut et sous le champ. Remettez « BUT Informatique », 150 places, enregistrez : retour au détail avec 150. Puis ouvrez f2 : pas d'alerte.

Puis les tests :

```bash
npm test -w fil-rouge -- tp7-formulaire-rjsf
```

Sept tests : quatre sur le formulaire (prérempli, erreurs en français, enregistrement avec le jeton, erreur de l'API), trois sur le HTML (mise en forme gardée, attributs dangereux retirés, description de la page détail). Le TP est fini quand ils passent tous.

**Dans votre code** : `grep -rn "uiSchema\|customizeValidator\|localize\|dangerouslySetInnerHTML" src`. Où sont chargés vos schémas ? Chaque `dangerouslySetInnerHTML` passe-t-il par DOMPurify ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp7-bonus`

1. **Règle croisée** (dans `FormationForm`) : une formation au statut `publiee` doit avoir une description. Prop `customValidate` de `<Form>` (type `CustomValidator<Formation>` de `@rjsf/utils`), message « Une formation publiée doit avoir une description. ». Attention : un champ vidé disparaît des données (`undefined`, pas `''`).
2. **Annuler** (dans `FormationEditionPage`) : un bouton « Annuler » (`type="button"`) qui revient au détail sans rien envoyer.
