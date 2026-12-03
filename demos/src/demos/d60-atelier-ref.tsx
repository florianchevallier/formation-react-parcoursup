import { useRef, useState } from 'react'

export const titre = 'Atelier 1 · useRef : le champ de recherche'
export const objectif = 'Donner le focus à un champ, et compter les frappes sans redessiner l’écran.'

// CORRIGÉ

export default function AtelierRef() {
  const [texte, setTexte] = useState('')
  const [resultat, setResultat] = useState('')
  const champ = useRef<HTMLInputElement>(null) // React y range le <input> après le montage
  const frappes = useRef(0) // une boîte : la modifier ne redessine rien

  const rechercher = () => {
    if (texte.trim() === '') {
      champ.current?.focus()
      return
    }
    setResultat(`Recherche de « ${texte} »`)
  }

  const combien = () => {
    console.log('frappes', frappes.current)
  }

  return (
    <div className="carte">
      <label>
        Formation{' '}
        <input
          ref={champ}
          value={texte}
          onChange={(e) => {
            frappes.current += 1
            setTexte(e.target.value)
          }}
        />
      </label>
      <button onClick={rechercher}>Rechercher</button>
      <button onClick={combien}>Combien de frappes ?</button>
      <p>{resultat}</p>
    </div>
  )
}
