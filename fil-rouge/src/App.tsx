import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { EnTete } from './components/EnTete'

// Layout de la route racine : l'en-tête reste affiché, seules les pages enfants changent dans <Outlet />.
export default function App() {
  return (
    <>
      <EnTete />
      <main>
        <Suspense fallback={<p>Chargement de la page…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </>
  )
}
