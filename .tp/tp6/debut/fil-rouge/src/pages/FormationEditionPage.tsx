import { Link, useParams } from 'react-router'

// Page provisoire : au TP6, on protège la route ; le formulaire d'édition (RJSF) arrive au TP7.
export default function FormationEditionPage() {
  const { id } = useParams()
  return (
    <section>
      <h1>Modifier la formation {id}</h1>
      <p>Le formulaire arrive au TP7.</p>
      <Link to=".." relative="path">
        Retour au détail
      </Link>
    </section>
  )
}
