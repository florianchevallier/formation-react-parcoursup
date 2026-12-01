import { formationsInitiales } from '../../mock-api/data'
import { ListeFiltrable } from './components/ListeFiltrable'

// TODO TP3 : App devient le layout de toutes les pages : <EnTete />, puis <main> avec <Outlet /> dans un <Suspense>.
// La liste ci-dessous n'est pas perdue : pages/FormationsPage.tsx l'affiche déjà, sur l'URL /formations.
export default function App() {
  return (
    <>
      <h1>Formations</h1>
      {/* Les données, en clair : le tableau de mock-api/data.ts. Au TP4, elles viendront de l'API. */}
      <ListeFiltrable formations={formationsInitiales} />
    </>
  )
}
