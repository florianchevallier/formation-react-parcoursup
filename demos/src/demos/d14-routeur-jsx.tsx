import { lazy, Suspense } from 'react'
import {
  createMemoryRouter,
  createRoutesFromElements,
  Link,
  matchRoutes,
  NavLink,
  Outlet,
  Route,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router'
import { RouterProvider } from 'react-router/dom' // RouterProvider affiche la route qui correspond à l'adresse

export const titre = 'D14 · React Router : des routes en JSX'
export const objectif = 'Savoir déclarer des routes en JSX : le layout parent reste affiché et la route choisie par l’URL s’affiche dans son Outlet.'

// Aide de la démo, pas du routeur : l'URL simulée et la route qui lui correspond
function RouteChoisie() {
  const { pathname } = useLocation()
  const choisie = matchRoutes(router.routes, pathname)?.at(-1)
  const motif = choisie?.route.index ? 'index' : choisie?.route.path
  const params = Object.entries(choisie?.params ?? {}).filter(([nom]) => nom !== '*')
  return (
    <p>
      URL simulée : <code>{pathname}</code> · Route choisie : <code>{motif}</code>
      {params.map(([nom, valeur]) => (
        <span key={nom}>
          {' '}
          · {nom} = <code>{valeur}</code>
        </span>
      ))}
    </p>
  )
}

const cadreLayout = { border: '2px solid var(--encre)', borderRadius: '0.8rem', padding: '0.4rem 1rem 1rem' }
const cadreOutlet = { border: '2px dashed #F5C842', borderRadius: '0.6rem', padding: '0.4rem 1rem 0.6rem' }

function Layout() {
  return (
    <>
      <RouteChoisie />
      <fieldset style={cadreLayout}>
        <legend>Layout : en-tête et liens</legend>
        <nav>
          <NavLink to="/" end>
            Accueil
          </NavLink>
          <NavLink to="/formations" end>
            Formations
          </NavLink>
          <NavLink to="/formations/initiale/bts/f1">Détail BTS SIO</NavLink>
          <NavLink to="/formations/distanciel/but/f3">Mode inconnu</NavLink>
          <NavLink to="/lente">Page lente</NavLink>
          <NavLink to="/nimporte">URL inconnue</NavLink>
        </nav>
        <fieldset style={cadreOutlet}>
          <legend>Outlet : la route choisie s’affiche ici</legend>
          <Suspense fallback={<p>Chargement de la page…</p>}>
            <Outlet />
          </Suspense>
        </fieldset>
      </fieldset>
    </>
  )
}

function Liste() {
  return (
    <ul>
      <li>
        <Link to="/formations/initiale/bts/f1">BTS SIO</Link>
      </li>
      <li>
        <Link to="/formations/apprentissage/but/f4">BUT Génie électrique</Link>
      </li>
    </ul>
  )
}

function Detail() {
  const { mode, type, id } = useParams() // toujours des string | undefined
  const navigate = useNavigate()
  return (
    <>
      <p>
        Détail : mode = {mode}, type = {type}, id = {id}
      </p>
      <button onClick={() => navigate(-1)}>Retour</button>
    </>
  )
}

const PageLente = lazy(async () => {
  await new Promise((r) => setTimeout(r, 800))
  return { default: () => <p>Page chargée à la demande</p> }
})

// Même forme que votre main.tsx : createRoutesFromElements + route racine qui porte le layout
export const router = createMemoryRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route index element={<p>Accueil</p>} />
      <Route path="formations" element={<Liste />} />
      <Route path="formations/:mode/:type/:id" element={<Detail />} />
      <Route path="lente" element={<PageLente />} />
      <Route path="*" element={<p>Introuvable</p>} />
    </Route>,
  ),
)

export default function DemoRouteur() {
  return <RouterProvider router={router} />
}
