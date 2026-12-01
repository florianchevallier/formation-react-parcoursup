import { useEffect, useState } from 'react'

export const titre = 'D6 · Piège : l’effet inutile'
export const objectif = 'Comprendre qu’une donnée calculable à partir du state se calcule pendant le rendu, sans second state ni effet.'

const villes = ['Toulouse', 'Tarbes', 'Castelnaudary', 'Albi', 'Montauban']

// Avant : un state de plus, synchronisé par un effet. Deux rendus par frappe, et le lint 7.x le signale.
function FiltreAvecEffet() {
  const [texte, setTexte] = useState('')
  const [visibles, setVisibles] = useState(villes)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- volontaire : c'est le piège montré en formation
    setVisibles(villes.filter((v) => v.toLowerCase().includes(texte.toLowerCase())))
  }, [texte])
  return <Liste texte={texte} setTexte={setTexte} visibles={visibles} />
}

// Après : une donnée dérivée se calcule pendant le rendu.
function FiltreDerive() {
  const [texte, setTexte] = useState('')
  const visibles = villes.filter((v) => v.toLowerCase().includes(texte.toLowerCase()))
  return <Liste texte={texte} setTexte={setTexte} visibles={visibles} />
}

function Liste({ texte, setTexte, visibles }: { texte: string; setTexte: (t: string) => void; visibles: string[] }) {
  return (
    <div className="carte">
      <input aria-label="Filtrer" value={texte} onChange={(e) => setTexte(e.target.value)} />
      <p>{visibles.join(', ') || 'aucune'}</p>
    </div>
  )
}

export default function DemoEffetInutile() {
  return (
    <>
      <h2>Avec useEffect</h2>
      <FiltreAvecEffet />
      <h2>Donnée dérivée</h2>
      <FiltreDerive />
    </>
  )
}
