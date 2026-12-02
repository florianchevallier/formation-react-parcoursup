import {
  createMemoryRouter,
  createRoutesFromElements,
  Link,
  NavLink,
  Outlet,
  Route,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router'
import { RouterProvider } from 'react-router/dom'

export const titre = 'D42 · Layouts imbriqués et navigation'
export const objectif = 'Savoir imbriquer des layouts sur plusieurs niveaux de routes et garder dans l’URL un état à partager, comme un filtre.'

const formations = [
  { id: 'f1', intitule: 'BTS SIO', ville: 'Toulouse' },
  { id: 'f4', intitule: 'BUT Génie électrique', ville: 'Tarbes' },
  { id: 'f5', intitule: 'Licence pro Métiers du numérique', ville: 'Toulouse' },
]

function Racine() {
  const { pathname, search } = useLocation()
  return (
    <div className="carte">
      <p>
        URL simulée : <code>{pathname + search}</code>
      </p>
      <nav>
        <NavLink to="/" end>
          Accueil
        </NavLink>{' '}
        · <NavLink to="/catalogue">Catalogue</NavLink>
      </nav>
      <Outlet /> {/* niveau 1 */}
    </div>
  )
}

function Catalogue() {
  // L'état du filtre vit dans l'URL : partageable, et conservé par « Précédent »
  const [params, setParams] = useSearchParams()
  const ville = params.get('ville') ?? ''
  const visibles = formations.filter((f) => !ville || f.ville === ville)
  return (
    <div className="carte">
      <h2>Catalogue</h2>
      <select value={ville} onChange={(e) => setParams(e.target.value ? { ville: e.target.value } : {})}>
        <option value="">Toutes les villes</option>
        <option>Toulouse</option>
        <option>Tarbes</option>
      </select>
      <ul>
        {visibles.map((f) => (
          <li key={f.id}>
            <Link to={{ pathname: f.id, search: params.toString() }}>{f.intitule}</Link> {/* /catalogue/f1, ville gardée */}
          </li>
        ))}
      </ul>
      <Outlet /> {/* niveau 2 : le détail s'affiche sous la liste */}
    </div>
  )
}

function Fiche() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const f = formations.find((x) => x.id === id)
  if (!f) return <p>Formation inconnue</p>
  return (
    <div className="carte">
      <h3>{f.intitule}</h3>
      <button onClick={() => navigate({ pathname: '..', search: params.toString() })}>Fermer</button>{' '}
      <button onClick={() => navigate('/', { replace: true })}>Accueil sans historique</button>
    </div>
  )
}

export const router = createMemoryRouter(
  createRoutesFromElements(
    <Route path="/" element={<Racine />}>
      <Route index element={<p>Accueil</p>} />
      <Route path="catalogue" element={<Catalogue />}>
        <Route index element={<p>Choisissez une formation.</p>} />
        <Route path=":id" element={<Fiche />} />
      </Route>
    </Route>,
  ),
)

export default function DemoRoutesImbriquees() {
  return <RouterProvider router={router} />
}
