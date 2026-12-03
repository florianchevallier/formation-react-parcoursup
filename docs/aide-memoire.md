# Aide-mémoire Java → React / TypeScript

| En Java | En React / TypeScript | À retenir |
|---|---|---|
| `pom.xml`, `mvn install` | `package.json`, `npm ci` | `npm ci` installe exactement `package-lock.json` |
| `mvn package` | `npm run build` (`tsc -b && vite build`) | `tsc -b` vérifie les types, Vite produit `dist/` |
| `mvn test`, JUnit + AssertJ | `npm test`, Vitest + Testing Library | on teste à travers le DOM, par rôle et libellé |
| Typage nominal (`implements`) | Typage structurel | seule la forme compte |
| `enum` | union de littéraux `'a' \| 'b'` | `erasableSyntaxOnly` interdit `enum` |
| `List<T>`, méthodes génériques | `T[]`, `function f<T>()` | mêmes idées |
| `Optional<T>` | `T \| undefined`, `?.`, `??` | `strict` actif par défaut en TS 6 |
| Cast `(Formation) obj` | `obj as Formation` | aucun contrôle à l'exécution |
| Bean Validation | JSON Schema (RJSF + AJV) | messages traduits par `ajv-i18n` |
| Classe avec état | composant fonction + `useState` | l'interface est une fonction de l'état |
| Objet muté | nouvel objet / tableau (`...`, `map`, `filter`) | React compare les références |
| Getter calculé | donnée dérivée dans le rendu | ni `useState`, ni `useEffect` |
| `@PostConstruct` / `@PreDestroy` | `useEffect(() => { …; return nettoyage }, [deps])` | pour l'extérieur uniquement (timer, réseau, abonnement) |
| Injection de dépendances | Context (`createContext`, `<Ctx value>`, `use(Ctx)`) | résolu par position dans l'arbre |
| Automate / command handler | `useReducer` | `(état, action) => nouvel état` |
| Lambda qui capture une variable | closure d'un rendu | attention aux valeurs périmées : `setX((x) => …)` |
| `RestTemplate` / `WebClient` | `fetch` rangé dans `requete()` (`api/fetchWrapper.ts`) | `fetch` ne lève rien sur 404/500 : tester `ok` |
| Spring Security (filtre) | `ProtectedRoute` | le front masque, le back refuse |
| `@RequestMapping("/{id}")` | `<Route path="formations/:mode/:type/:id">`, `useParams()` | les paramètres sont des `string` |
| Page d'erreur | `errorElement`, `useRouteError()` | une route enfant peut avoir le sien |
| Lazy loading | `lazy(() => import(…))` + `<Suspense>` | le Suspense décide de ce qui reste affiché |

## Les pièges des trois jours

1. Muter le state (`push`, affectation) : rien ne se réaffiche.
2. `key={index}` dans une liste qui change : les lignes échangent leur contenu.
3. `useEffect` pour une donnée calculable : un rendu de trop, et la règle `set-state-in-effect` le refuse.
4. L'effet sans nettoyage : StrictMode le révèle en l'exécutant deux fois en développement.
5. Une closure qui voit un vieux state.
6. Une réponse réseau qui arrive après la suivante : `AbortController`.
7. `as` sur une réponse d'API : TypeScript ne vérifie rien à l'exécution.
8. `dangerouslySetInnerHTML` sans `DOMPurify.sanitize`.
9. PKCE hors HTTPS (et hors `localhost`) : `crypto.subtle` n'existe pas.
10. `RouterProvider` importé de `react-router` au lieu de `react-router/dom`.
