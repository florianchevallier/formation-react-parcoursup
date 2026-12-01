import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router'
import App from './App'

// TODO TP3 (voir ENONCE.md) : sous la route racine "/" (layout <App />, errorElement <ErrorPage />), les routes enfants :
// - index : <AccueilPage />
// - "formations" : la liste (<FormationsPage />)
// - "formations/:mode/:type/:id" : le détail (<FormationDetailPage />)
// - "*" : <NotFoundPage />
// Puis la liste et le détail chargés à la demande, avec lazy(() => import('./pages/…')).
export const routes = createRoutesFromElements(<Route path="/" element={<App />} />)

export const router = createBrowserRouter(routes)
