import { memo, useMemo, useState } from 'react'

export const titre = 'D36 · useMemo et memo, mesurés au Profiler'
export const objectif = 'Comprendre qu’on mesure au Profiler avant de mémoïser, et voir quels calculs et rendus useMemo et memo évitent vraiment.'

interface Candidat {
  nom: string
  note: number
}

// 5 000 candidats fictifs : notes 0, 1, 2… 20, puis on recommence
const candidats: Candidat[] = Array.from({ length: 5000 }, (_, i) => ({ nom: `Candidat ${i + 1}`, note: i % 21 }))

// Garde ceux qui ont au moins noteMin, du meilleur au moins bon.
// Ralenti exprès (60 ms) pour que le Profiler le montre.
export function classer(noteMin: number): Candidat[] {
  const debut = performance.now()
  while (performance.now() - debut < 60) {
    // attente active
  }
  return candidats.filter((c) => c.note >= noteMin).sort((a, b) => b.note - a.note)
}

const Classement = memo(function Classement({ admis }: { admis: Candidat[] }) {
  return (
    <p>
      {admis.length} candidats admis. En tête : {admis[0].nom} ({admis[0].note}/20)
    </p>
  )
})

function SansMemo({ noteMin }: { noteMin: number }) {
  const admis = classer(noteMin) // refait à CHAQUE rendu
  return <Classement admis={admis} />
}

function AvecMemo({ noteMin }: { noteMin: number }) {
  const admis = useMemo(() => classer(noteMin), [noteMin]) // refait seulement si noteMin change
  return <Classement admis={admis} />
}

export default function DemoMemo() {
  const [commentaire, setCommentaire] = useState('')
  const [noteMin, setNoteMin] = useState(10)
  const [memoise, setMemoise] = useState(false)
  return (
    <div className="carte">
      <button onClick={() => setNoteMin((n) => n + 1)} disabled={noteMin >= 20}>
        Note minimale : {noteMin} (+1)
      </button>
      {memoise ? <AvecMemo noteMin={noteMin} /> : <SansMemo noteMin={noteMin} />}
      <label>
        Commentaire du jury (n'entre pas dans le classement){' '}
        <input value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={memoise} onChange={(e) => setMemoise(e.target.checked)} /> Mémoïser le classement
      </label>
      <pre>{memoise ? 'const admis = useMemo(() => classer(noteMin), [noteMin])' : 'const admis = classer(noteMin) // à chaque rendu'}</pre>
    </div>
  )
}
