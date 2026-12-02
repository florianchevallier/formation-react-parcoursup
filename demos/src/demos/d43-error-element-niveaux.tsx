import { createMemoryRouter, createRoutesFromElements, Link, Outlet, Route, useRouteError } from 'react-router'
import { RouterProvider } from 'react-router/dom'

export const titre = 'D43 · errorElement à plusieurs niveaux'
export const objectif = 'Savoir placer un errorElement à la racine comme filet et un sur chaque route métier, pour que le menu reste affiché en cas d’erreur.'

function Erreur({ niveau }: { niveau: string }) {
  const erreur = useRouteError()
  return (
    <p className="erreur">
      Attrapé par l’errorElement {niveau} : {erreur instanceof Error ? erreur.message : 'erreur inconnue'}
    </p>
  )
}

function Plante(): never {
  throw new Error('rendu impossible')
}

function Layout() {
  return (
    <div className="carte">
      <nav>
        <Link to="/">Accueil</Link> · <Link to="/protegee">Page avec son errorElement</Link> ·{' '}
        <Link to="/nue">Page sans errorElement</Link>
      </nav>
      <Outlet />
    </div>
  )
}

const erreurRacine = <Erreur niveau="de la racine (le menu disparaît)" />
const erreurPage = <Erreur niveau="de la page (le menu reste)" />

export const router = createMemoryRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={erreurRacine}>
      <Route index element={<p>Tout va bien</p>} />
      {/* L'erreur remonte au errorElement le plus proche : celui de la route enfant, le layout reste */}
      <Route path="protegee" element={<Plante />} errorElement={erreurPage} />
      <Route path="nue" element={<Plante />} />
    </Route>,
  ),
)

export default function DemoErreursNiveaux() {
  return (
    <>
      <RouterProvider router={router} />
      {/* Le routeur vit hors du composant : après une erreur, seule une navigation le remet à zéro */}
      <button onClick={() => void router.navigate('/')}>Recommencer</button>
    </>
  )
}
