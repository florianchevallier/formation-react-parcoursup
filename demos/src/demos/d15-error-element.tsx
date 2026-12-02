import { createMemoryRouter, createRoutesFromElements, data, isRouteErrorResponse, Link, Outlet, Route, useRouteError } from 'react-router'
import { RouterProvider } from 'react-router/dom'

export const titre = 'D15 · errorElement, 404 et loader'
export const objectif = 'Savoir afficher une page d’erreur avec errorElement quand un composant plante ou qu’un loader refuse la page avec une réponse 404.'

function PageErreur() {
  const erreur = useRouteError()
  // Deux familles : une réponse HTTP lancée par un loader, ou une exception JavaScript
  if (isRouteErrorResponse(erreur)) {
    return (
      <p className="erreur">
        {erreur.status} : {String(erreur.data)}
      </p>
    )
  }
  return <p className="erreur">Erreur : {erreur instanceof Error ? erreur.message : 'inconnue'}</p>
}

function Plante(): never {
  throw new Error('Ce composant a planté pendant le rendu')
}

function Layout() {
  return (
    <div className="carte">
      <nav>
        <Link to="/">Accueil</Link> ·{' '}
        <Link to="/plante">Composant qui plante</Link>
      </nav>
      <Outlet />
    </div>
  )
}

export const router = createMemoryRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={<PageErreur />}>
      <Route index element={<p>Tout va bien</p>} />
      <Route path="plante" element={<Plante />} />
      {/* Ouverture : un loader charge AVANT l'affichage et peut lancer une réponse HTTP */}
      <Route
        path="formations/:id"
        loader={({ params }) => {
          throw data(`Formation ${params.id} introuvable`, { status: 404 })
        }}
        element={<p>jamais affiché</p>}
      />
    </Route>,
  ),
)

export default function DemoErreurs() {
  return (
    <>
      <RouterProvider router={router} />
      {/* Le routeur vit hors du composant : après une erreur, seule une navigation le remet à zéro */}
      <button onClick={() => void router.navigate('/')}>Recommencer</button>
      <details>
        <summary>Réserve : un loader qui répond 404</summary>
        <button onClick={() => void router.navigate('/formations/inconnue')}>Loader 404</button>
      </details>
    </>
  )
}
