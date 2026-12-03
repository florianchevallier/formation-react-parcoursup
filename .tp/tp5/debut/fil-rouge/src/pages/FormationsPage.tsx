import { ListeFiltrable } from '../components/ListeFiltrable'
import { useFormations } from '../hooks/formations'

export default function FormationsPage() {
  const etat = useFormations() // TODO TP5 : à remplacer par votre fetch (deux useState, un useEffect ; voir ENONCE.md)

  return (
    <section>
      <h1>Formations</h1>
      {etat.statut === 'chargement' && <p>Chargement…</p>}
      {etat.statut === 'erreur' && <p role="alert">Erreur : {etat.erreur.message}</p>}
      {etat.statut === 'succes' && <ListeFiltrable formations={etat.donnees} />}
    </section>
  )
}
