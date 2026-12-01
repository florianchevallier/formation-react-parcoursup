import { Link } from 'react-router'
import { useFormation } from '../hooks/formations'

export default function FormationDetailPage() {
  // TODO TP3 : lire l'id dans l'URL avec useParams() (même nom que dans le chemin de la route : :id),
  // et le passer à useFormation à la place de 'f1'.
  const etat = useFormation('f1')

  if (etat.statut === 'chargement') return <p>Chargement…</p>
  if (etat.statut === 'erreur') return <p role="alert">{etat.erreur.message}</p>

  const f = etat.donnees
  return (
    <article>
      <h1>{f.intitule}</h1>
      <dl>
        <dt>Établissement</dt>
        <dd>{f.etablissement}</dd>
        <dt>Ville</dt>
        <dd>{f.ville}</dd>
        <dt>Mode</dt>
        <dd>{f.mode === 'initiale' ? 'Formation initiale' : 'Apprentissage'}</dd>
        <dt>Places</dt>
        <dd>{f.places}</dd>
        <dt>Mots-clés</dt>
        <dd>{f.motsCles.join(', ') || '—'}</dd>
      </dl>
      <p>
        <Link to="/formations">Retour à la liste</Link>
      </p>
    </article>
  )
}
