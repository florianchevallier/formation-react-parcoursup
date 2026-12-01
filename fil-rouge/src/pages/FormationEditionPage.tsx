import { useState, useTransition } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useApi } from '../api/ApiContext'
import { FormationForm } from '../formulaires/FormationForm'
import { useChargement } from '../hooks/useChargement'
import type { Formation } from '../types'

export default function FormationEditionPage() {
  const { id = '' } = useParams()
  const api = useApi()
  const navigate = useNavigate()
  const [enCours, demarrerTransition] = useTransition()
  const [erreur, setErreur] = useState<string>()

  // Le formulaire est décrit par le schéma stocké dans l'API (Kinto chez vous) : on charge les deux en parallèle.
  const etat = useChargement(`edition/${id}`, (signal) =>
    Promise.all([api.lireFormation(id, signal), api.lireSchema('formation', signal)]),
  )

  function revenirAuDetail() {
    navigate('..', { relative: 'path' })
  }

  // La transition passe enCours à true pendant l'envoi : le formulaire est désactivé, pas de double envoi
  function enregistrer(modifiee: Formation) {
    demarrerTransition(async () => {
      try {
        await api.modifierFormation(id, modifiee)
        revenirAuDetail()
      } catch (e) {
        setErreur(e instanceof Error ? e.message : String(e))
      }
    })
  }

  if (etat.statut === 'chargement') return <p>Chargement…</p>
  if (etat.statut === 'erreur') return <p role="alert">Erreur : {etat.erreur.message}</p>

  const [formation, { schema, uiSchema }] = etat.donnees
  return (
    <section>
      <h1>Modifier « {formation.intitule} »</h1>
      {erreur && <p role="alert">Enregistrement impossible : {erreur}</p>}
      {enCours && <p>Enregistrement…</p>}
      <FormationForm
        schema={schema}
        uiSchema={uiSchema}
        formData={formation}
        disabled={enCours}
        onSubmit={enregistrer}
      />
      {/* Bonus 2 : revenir au détail sans rien envoyer */}
      <button type="button" disabled={enCours} onClick={revenirAuDetail}>
        Annuler
      </button>
    </section>
  )
}
