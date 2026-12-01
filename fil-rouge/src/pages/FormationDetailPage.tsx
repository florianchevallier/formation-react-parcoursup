import { Link, useParams } from 'react-router'
import { useFormation } from '../hooks/formations'
import NotFoundPage from './NotFoundPage'

export default function FormationDetailPage() {
  const { mode, id = '' } = useParams()
  const etat = useFormation(id)

  // Bonus TP3 : useParams ne renvoie que des string | undefined, rien ne garantit que :mode est valide.
  // Le test vient après les hooks (règle des hooks : jamais de return avant un hook).
  if (mode !== 'initiale' && mode !== 'apprentissage') return <NotFoundPage />

  if (etat.statut === 'chargement') return <p>Chargement…</p>
  // TODO TP4 : sur une 404 de l'API (une HttpError de statut 404), afficher « Formation introuvable. » ;
  // sinon « Erreur : » suivi du message.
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
