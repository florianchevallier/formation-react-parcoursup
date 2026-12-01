import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

export const titre = 'D11 · Actions : <form action> et useActionState'
export const objectif = 'Savoir brancher une action sur <form action> avec useActionState : React gère l’envoi, l’attente et le résultat, sans useState par champ.'

interface Etat {
  message?: string
  erreur?: string
}

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Une action reçoit l'état précédent et le FormData ; ce qu'elle renvoie devient le nouvel état
async function enregistrer(_precedent: Etat, donnees: FormData): Promise<Etat> {
  await attendre(800) // simule l'appel réseau
  const intitule = String(donnees.get('intitule') ?? '').trim()
  if (intitule.length < 3) return { erreur: 'Intitulé trop court' }
  return { message: `« ${intitule} » enregistré` }
}

// useFormStatus lit l'état du <form> parent : pratique pour un bouton réutilisable
function BoutonEnvoyer() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Envoi…' : 'Enregistrer'}</button>
}

export default function DemoActions() {
  const [etat, action, enCours] = useActionState(enregistrer, {})
  return (
    // Pas de useState par champ, pas de preventDefault : React gère l'envoi, l'attente et réinitialise le formulaire
    <form action={action} className="carte">
      <label>
        Intitulé <input name="intitule" disabled={enCours} />
      </label>
      <BoutonEnvoyer />
      {etat.erreur && <p className="erreur">{etat.erreur}</p>}
      {etat.message && <p>{etat.message}</p>}
    </form>
  )
}
