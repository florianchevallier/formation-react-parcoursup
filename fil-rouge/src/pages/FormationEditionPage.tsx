import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useApi } from '../api/useApi'
import { FormationForm } from '../formulaires/FormationForm'
import type { Formation, SchemaFormulaire } from '../types'

export default function FormationEditionPage() {
  const { id } = useParams()
  const api = useApi()
  const navigate = useNavigate()
  const [formation, setFormation] = useState<Formation>()
  const [formulaire, setFormulaire] = useState<SchemaFormulaire>()
  const [erreur, setErreur] = useState<string>()

  // Palier 1 : deux données, deux effets, deux states
  useEffect(() => {
    api.get<Formation>(`/formations/records/${id}`).then(setFormation)
  }, [api, id])

  useEffect(() => {
    api.get<SchemaFormulaire>('/schemas/records/formation').then(setFormulaire)
  }, [api])

  // Paliers 3 et 4 : le PATCH part du clic (useApi y met le jeton) ; un refus affiche le message et on reste sur la page
  async function enregistrer(modifiee: Formation) {
    try {
      await api.patch(`/formations/records/${id}`, modifiee)
      navigate('..', { relative: 'path' })
    } catch (e) {
      setErreur((e as Error).message)
    }
  }

  if (!formation || !formulaire) return <p>Chargement…</p>
  return (
    <section>
      <h1>Modifier « {formation.intitule} »</h1>
      {erreur && <p role="alert">Enregistrement impossible : {erreur}</p>}
      <FormationForm
        schema={formulaire.schema}
        uiSchema={formulaire.uiSchema}
        formData={formation}
        onSubmit={enregistrer}
      />
      {/* Bonus 2 : revenir au détail sans rien envoyer */}
      <button type="button" onClick={() => navigate('..', { relative: 'path' })}>
        Annuler
      </button>
    </section>
  )
}
