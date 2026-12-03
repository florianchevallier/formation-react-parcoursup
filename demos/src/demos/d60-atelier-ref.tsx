import { useState } from 'react'

export const titre = 'Atelier 1 · useRef : mesurer une carte'
export const objectif = 'Accéder à un élément du DOM avec une ref pour lire sa largeur.'

// À FAIRE
// 1. Poser une ref sur la carte bleue (useRef<HTMLDivElement>(null) et ref={…}).
// 2. « Mesurer » range sa largeur (ref.current.offsetWidth) dans le state `largeur`.
//    ref.current peut valoir null : testez-le avant.
// Fini quand : « Mesurer » affiche la largeur en px, et le badge « format mobile »
// apparaît si on rétrécit la fenêtre jusqu'à ce que la carte fasse moins de 400 px, puis qu'on remesure.
// Bonus : remesurer tout seul quand la fenêtre change de taille
// (window.addEventListener('resize', …) dans un useEffect, sans oublier le nettoyage).

export default function AtelierRef() {
  const [largeur, setLargeur] = useState<number | null>(null)

  const mesurer = () => {
    setLargeur(null) // TODO : remplacer null par la largeur de la carte
  }

  return (
    <>
      <button onClick={mesurer}>Mesurer</button>
      <div
        style={{
          width: '60%', padding: '1.5rem', marginTop: '1rem',
          borderRadius: 12, background: '#1d4ed8', color: 'white',
        }}
      >
        <p style={{ fontSize: '2rem', margin: 0 }}>{largeur === null ? '? px' : `${largeur} px`}</p>
        {largeur !== null && largeur < 400 && <p style={{ margin: 0, fontWeight: 'bold' }}>Format mobile</p>}
      </div>
    </>
  )
}
