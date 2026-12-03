import { useEffect, useState } from 'react'
import { useAuth } from 'react-oidc-context'
import { useNavigate, useParams } from 'react-router'
import { FormationForm } from '../formulaires/FormationForm'
import type { Formation, SchemaFormulaire } from '../types'

const URL_FORMATIONS = '/kinto/v1/buckets/catalogue/collections/formations/records'
const URL_SCHEMA = '/kinto/v1/buckets/catalogue/collections/schemas/records/formation'

export default function FormationEditionPage() {
  const { id } = useParams()
  const jeton = useAuth().user?.access_token
  const navigate = useNavigate()
  const [formation, setFormation] = useState<Formation>()
  const [formulaire, setFormulaire] = useState<SchemaFormulaire>()
  const [erreur, setErreur] = useState<string>()

  // Palier 1 : deux données, deux effets, deux states
  useEffect(() => {
    fetch(`${URL_FORMATIONS}/${id}`)
      .then((reponse) => reponse.json())
      .then((corps) => setFormation(corps.data))
  }, [id])

  useEffect(() => {
    fetch(URL_SCHEMA)
      .then((reponse) => reponse.json())
      .then((corps) => setFormulaire(corps.data))
  }, [])

  // Paliers 3 et 4 : le PATCH part du clic, avec le jeton ; un refus affiche le message et on reste sur la page
  async function enregistrer(modifiee: Formation) {
    const reponse = await fetch(`${URL_FORMATIONS}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jeton}` },
      body: JSON.stringify({ data: modifiee }),
    })
    if (!reponse.ok) {
      const corps = await reponse.json()
      setErreur(corps.message)
      return
    }
    navigate('..', { relative: 'path' })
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
