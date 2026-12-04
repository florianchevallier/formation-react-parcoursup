import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { estMode, LIBELLES_MODE, type Formation } from '../types'
import NotFoundPage from './NotFoundPage'

export default function FormationDetailPage() {
  const { mode } = useParams()
  const [f] = useState<Formation>() // TODO TP5 : charger la formation :id avec fetch, comme dans FormationsPage

  // Bonus TP3. Après les hooks : jamais de return avant un hook. useParams ne garantit pas que :mode est valide.
  if (!estMode(mode)) return <NotFoundPage />

  if (!f) return <p>Chargement…</p>

  return (
    <article>
      <h1>{f.intitule}</h1>
      <dl>
        <dt>Établissement</dt>
        <dd>{f.etablissement}</dd>
        <dt>Ville</dt>
        <dd>{f.ville}</dd>
        <dt>Mode</dt>
        <dd>{LIBELLES_MODE[f.mode]}</dd>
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
