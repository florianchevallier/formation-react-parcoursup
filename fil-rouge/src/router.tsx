import { lazy } from 'react'
import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router'
import App from './App'
import { ProtectedRoute } from './auth/ProtectedRoute'
import AccueilPage from './pages/AccueilPage'
import ErrorPage from './pages/ErrorPage'
import NotFoundPage from './pages/NotFoundPage'

// Pages chargées à la demande (un fichier JS par page au build)
const LazyFormationsPage = lazy(() => import('./pages/FormationsPage'))
const LazyFormationDetailPage = lazy(() => import('./pages/FormationDetailPage'))
const LazyFormationEditionPage = lazy(() => import('./pages/FormationEditionPage'))

export const routes = createRoutesFromElements(
  <Route path="/" element={<App />} errorElement={<ErrorPage />}>
    <Route index element={<AccueilPage />} />
    <Route path="formations" element={<LazyFormationsPage />} />
    {/* Bonus TP3 : un errorElement sur la route enfant garde l'en-tête si le détail plante */}
    <Route path="formations/:mode/:type/:id" element={<LazyFormationDetailPage />} errorElement={<ErrorPage />} />
    <Route
      path="formations/:mode/:type/:id/edition"
      element={<ProtectedRoute element={<LazyFormationEditionPage />} permissionAction="formation:modifier" />}
    />
    <Route path="*" element={<NotFoundPage />} />
  </Route>,
)

export const router = createBrowserRouter(routes)
