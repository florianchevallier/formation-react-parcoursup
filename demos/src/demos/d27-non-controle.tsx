import { useRef, useState, type SubmitEvent } from 'react'

export const titre = 'D27 · Formulaire non contrôlé, FormData et useRef'
export const objectif = 'Savoir quand un formulaire non contrôlé suffit : lire les valeurs à l’envoi avec FormData, toujours des chaînes, et atteindre un nœud DOM avec useRef.'

export default function DemoNonControle() {
  const champ = useRef<HTMLInputElement>(null)
  const [envoye, setEnvoye] = useState<Record<string, FormDataEntryValue>>()

  // Non contrôlé : le DOM garde la valeur, on la lit à l'envoi
  const envoyer = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setEnvoye(Object.fromEntries(new FormData(e.currentTarget)))
  }

  return (
    <form onSubmit={envoyer} className="carte">
      <label>
        Intitulé <input ref={champ} name="intitule" defaultValue="BTS SIO" />
      </label>
      <label>
        Places <input name="places" type="number" defaultValue={20} />
      </label>
      <button type="button" onClick={() => champ.current?.focus()}>
        Aller au champ Intitulé
      </button>
      <button>Envoyer</button>
      {envoye && <pre>{JSON.stringify(envoye, null, 2)}</pre>}
    </form>
  )
}
