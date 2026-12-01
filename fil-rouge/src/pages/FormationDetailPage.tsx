import { Link, useParams } from 'react-router'
import { HttpError } from '../api/fetchWrapper'
import { usePermissions } from '../auth/permissions'
import { useFormation } from '../hooks/formations'
import NotFoundPage from './NotFoundPage'

export default function FormationDetailPage() {
  const { mode, id = '' } = useParams()
  const etat = useFormation(id)
  const { peut } = usePermissions()

  // Bonus TP3 : useParams ne renvoie que des string | undefined, rien ne garantit que :mode est valide.
  // Le test vient après les hooks (règle des hooks : jamais de return avant un hook).
  if (mode !== 'initiale' && mode !== 'apprentissage') return <NotFoundPage />

  if (etat.statut === 'chargement') return <p>Chargement…</p>
  if (etat.statut === 'erreur') {
    // Le message d'une 404 de l'API est technique : on affiche un texte pour l'utilisateur
    const introuvable = etat.erreur instanceof HttpError && etat.erreur.status === 404
    if (introuvable) return <p role="alert">Formation introuvable.</p>
    return <p role="alert">Erreur : {etat.erreur.message}</p>
  }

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
      {/* TODO TP7 : la description est du HTML saisi par les gestionnaires. Entre accolades, React l'affiche comme du texte.
          Remplacez ce <div> par <HtmlSain html={f.description} /> (components/HtmlSain.tsx). */}
      <div>{f.description}</div>
      {peut('formation:modifier') && <Link to="edition">Modifier</Link>}
      <p>
        <Link to="/formations">Retour à la liste</Link>
      </p>
    </article>
  )
}
