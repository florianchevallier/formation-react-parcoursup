import { useEffect, useRef, useState } from 'react'

export const titre = 'Atelier 1 · useRef : mesurer une carte'
export const objectif = 'Accéder à un élément du DOM avec une ref pour lire sa largeur.'

// CORRIGÉ

export default function AtelierRef() {
  const [largeur, setLargeur] = useState<number | null>(null)
  const carte = useRef<HTMLDivElement>(null) // React y range le <div> après le montage

  const mesurer = () => {
    if (carte.current) setLargeur(carte.current.offsetWidth)
  }

  // Bonus : remesurer à chaque redimensionnement de la fenêtre
  useEffect(() => {
    const surRedimension = () => {
      if (carte.current) setLargeur(carte.current.offsetWidth)
    }
    window.addEventListener('resize', surRedimension)
    return () => window.removeEventListener('resize', surRedimension)
  }, [])

  return (
    <>
      <button onClick={mesurer}>Mesurer</button>
      <div
        ref={carte}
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
