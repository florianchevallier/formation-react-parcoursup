import { useState, type ChangeEvent, type KeyboardEvent, type SubmitEvent } from 'react'

export const titre = 'D26 · Événements typés'
export const objectif = 'Savoir typer un gestionnaire d’événement (ChangeEvent, KeyboardEvent, SubmitEvent) pour que TypeScript connaisse l’élément qui l’a déclenché.'

export default function DemoEvenements() {
  const [journal, setJournal] = useState<{ id: string; texte: string }[]>([])
  const noter = (texte: string) => setJournal((j) => [{ id: crypto.randomUUID(), texte }, ...j].slice(0, 5))

  // Le type de l'événement dit d'où il vient : ici, e.target est un HTMLInputElement
  const surSaisie = (e: ChangeEvent<HTMLInputElement>) => noter(`change : ${e.target.value}`)
  const surTouche = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') e.currentTarget.blur()
    noter(`keydown : ${e.key}`)
  }
  // SubmitEvent (et non FormEvent, marqué @deprecated dans @types/react 19.2)
  const surEnvoi = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    noter(`submit : ${new FormData(e.currentTarget).get('ville')}`)
  }

  return (
    <form onSubmit={surEnvoi} className="carte">
      <label>
        Ville <input name="ville" onChange={surSaisie} onKeyDown={surTouche} />
      </label>
      <button>Envoyer</button>
      <ol>
        {journal.map((l) => (
          <li key={l.id}>{l.texte}</li>
        ))}
      </ol>
    </form>
  )
}
