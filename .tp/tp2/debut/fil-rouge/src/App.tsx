// Les données : 5 formations écrites en clair dans mock-api/data.ts (à la racine du dépôt), tableau formationsInitiales.
// Pour l'instant on les importe directement ; au TP4, elles viendront de l'API.
import { formationsInitiales } from '../../mock-api/data'
import { TableFormations } from './components/TableFormations'

export default function App() {
  return (
    <main>
      <h1>Formations</h1>
      {/* TODO TP2 : afficher <ListeFiltrable> (les filtres + la table) à la place de <TableFormations> */}
      <TableFormations formations={formationsInitiales} />
    </main>
  )
}
