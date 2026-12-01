import { useState, type SubmitEvent } from 'react'

export const titre = 'D4 · Formulaire contrôlé'
export const objectif = 'Comprendre qu’en formulaire contrôlé le state est la seule source de vérité, et qu’une erreur de validation se calcule au lieu de se stocker.'

interface Saisie {
  intitule: string
  places: number
  apprentissage: boolean
}

export default function DemoFormulaire() {
  const [saisie, setSaisie] = useState<Saisie>({ intitule: '', places: 20, apprentissage: false })
  const [envoye, setEnvoye] = useState<Saisie>()

  // Donnée dérivée : calculée, pas stockée
  const erreur = saisie.intitule.trim().length < 3 ? 'Au moins 3 caractères' : undefined

  const envoyer = (e: SubmitEvent) => {
    e.preventDefault() // sinon le navigateur recharge la page
    if (!erreur) setEnvoye(saisie)
  }

  return (
    <form onSubmit={envoyer} className="carte">
      <label>
        Intitulé
        <input value={saisie.intitule} onChange={(e) => setSaisie({ ...saisie, intitule: e.target.value })} />
      </label>
      {erreur && <p className="erreur">{erreur}</p>}
      <label>
        Places
        <input type="number" value={saisie.places} onChange={(e) => setSaisie({ ...saisie, places: e.target.valueAsNumber })} />
      </label>
      <label>
        <input
          type="checkbox"
          checked={saisie.apprentissage}
          onChange={(e) => setSaisie({ ...saisie, apprentissage: e.target.checked })}
        />{' '}
        En apprentissage
      </label>
      <button disabled={!!erreur}>Envoyer</button>
      {envoye && <pre>{JSON.stringify(envoye, null, 2)}</pre>}
    </form>
  )
}
