import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useApi } from '../api/useApi'
import { usePermissions } from '../auth/permissions'
import type { Formation } from '../types'
import NotFoundPage from './NotFoundPage'

export default function FormationDetailPage() {
  const { mode, id } = useParams()
  const api = useApi()
  const [f, setFormation] = useState<Formation>()
  const [erreur, setErreur] = useState<Error>()
  const { peut } = usePermissions()

  useEffect(() => {
    api.get<Formation>(`/formations/records/${id}`).then(setFormation).catch(setErreur)
  }, [api, id])

  // Bonus TP3 : useParams ne renvoie que des string | undefined, rien ne garantit que :mode est valide.
  // Le test vient après les hooks (règle des hooks : jamais de return avant un hook).
  if (mode !== 'initiale' && mode !== 'apprentissage') return <NotFoundPage />

  if (erreur) return <p role="alert">Erreur : {erreur.message}</p>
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
