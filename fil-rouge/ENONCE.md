# TP8 (bonus) · Un widget react-select

**À la fin du TP** : connecté en `gestionnaire`, dans le formulaire de BUT Informatique, le champ « Mots-clés » devient une liste react-select : les mots-clés choisis (développement, données) en étiquettes avec une croix, les autres dans une liste déroulante. Tapez « web » puis Entrée et enregistrez : le détail affiche « développement, données, web ».

![Le champ Mots-clés en react-select : les mots-clés choisis en étiquettes, les autres dans la liste déroulante](tp8-attendu.png)

**Ce que vous apprenez** : écrire votre propre widget RJSF (un composant qui reçoit une valeur et la renvoie) et l'utiliser à la place du `<select>` natif.

## 1. Lancez l'application

Keycloak doit tourner (`cd keycloak && docker compose up`), puis :

```bash
npm run fil-rouge
```

Ouvrez http://localhost:5173, connectez-vous en `gestionnaire` / `gestionnaire`, puis BUT Informatique → Modifier. Le formulaire du TP7 est là. Le champ « Mots-clés » est une liste native à choix multiples (Ctrl+clic pour en choisir plusieurs) : peu pratique.

## 2. Où vous travaillez

Trois fichiers :

```
formulaires/ReactSelectWidget.tsx   ← 1. le widget : reçoit les WidgetProps, affiche react-select
formulaires/widgets.ts              ← 2. le catalogue des widgets : SelectWidget → ReactSelectWidget
formulaires/FormationForm.tsx       ← 3. passer ce catalogue à <Form widgets={widgets}>
```

Le schéma ne change pas : `motsCles` est un tableau de valeurs choisies dans une liste (`enum`), et le uiSchema demande `'ui:widget': 'select'`. RJSF affiche alors son widget de base `SelectWidget`. En le remplaçant dans le catalogue, **toutes** les listes du formulaire passent à react-select, sans toucher au schéma.

Au départ, `ReactSelectWidget` renvoie `null` (il n'est encore branché nulle part) et `widgets.ts` exporte un catalogue vide.

## 3. À faire

1. **`ReactSelectWidget`** (`import Select from 'react-select'`), à partir des `WidgetProps` reçues :
   - les choix : `options.enumOptions`, déjà au format `{ value, label }` ;
   - la sélection : `value` (un tableau si `multiple`) ; retrouvez les options choisies parmi les choix ; `isMulti={multiple}` ;
   - `inputId={id}` et `aria-label={label}` : le champ est relié à son libellé (accessibilité, et c'est ce que cherchent les tests) ;
   - `onChange` : renvoyez à RJSF **la valeur** (ou le tableau des valeurs si `multiple`), jamais l'objet option de react-select ;
   - `onBlur={() => onBlur(id, value)}`, `isDisabled` si `disabled` ou `readonly`.
2. **`widgets.ts`** : `{ SelectWidget: ReactSelectWidget }`.
3. **`FormationForm.tsx`** : passez `widgets={widgets}` à `<Form>`.

## 4. Vérifiez

À l'écran : les mots-clés de BUT Informatique apparaissent en étiquettes avec une croix. Tapez « web » puis Entrée, enregistrez : le détail affiche « développement, données, web ».

Puis les tests :

```bash
npm test -w fil-rouge -- tp8-widget
```

Deux tests : les mots-clés actuels sont des étiquettes react-select, et un mot-clé ajouté au clavier est bien enregistré.

**Dans votre code** : vos widgets sont-ils déclarés par nom (`'ui:widget': 'monWidget'` dans le uiSchema, donc dans Kinto) ou en remplacement d'un widget de base ? Que doit savoir le back dans chaque cas ?

## Bonus (si vous avez fini)

Tests : `npm test -w fil-rouge -- tp8-bonus`

1. **Placeholder** : utilisez `placeholder` (rempli par `'ui:placeholder'` dans le uiSchema), « Choisir… » par défaut.
2. **Accessibilité** : `aria-invalid` vaut `true` quand `rawErrors` n'est pas vide, pour que le lecteur d'écran annonce le champ en erreur.
