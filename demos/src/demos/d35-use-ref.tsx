import { useEffect, useRef, useState } from 'react'

export const titre = 'D35 · useRef : une boîte hors du rendu'
export const objectif = 'Savoir quand utiliser une ref : garder une valeur entre les rendus sans redessiner l’écran, ou accéder à un nœud du DOM.'

export default function DemoUseRef() {
  // 1. Une ref vers un élément du DOM : React y range le <input> après le montage
  const champ = useRef<HTMLInputElement>(null)

  // 2. Une ref « boîte » : garder l'identifiant du timer sans provoquer de rendu
  const timer = useRef<number | undefined>(undefined)
  const [secondes, setSecondes] = useState(0)

  const demarrer = () => {
    if (timer.current !== undefined) return // déjà lancé
    timer.current = window.setInterval(() => setSecondes((s) => s + 1), 1000)
  }
  const arreter = () => {
    window.clearInterval(timer.current)
    timer.current = undefined
  }

  useEffect(() => {
    return () => window.clearInterval(timer.current)
  }, [])

  return (
    <>
      <div className="carte">
        <label>
          Intitulé <input ref={champ} />
        </label>
        <button onClick={() => champ.current?.focus()}>Mettre le focus dans le champ</button>
      </div>
      <div className="carte">
        <p>Chronomètre : {secondes} s</p>
        <button onClick={demarrer}>Démarrer</button> <button onClick={arreter}>Arrêter</button>{' '}
        <button onClick={() => setSecondes(0)}>Remettre à zéro</button>
      </div>
    </>
  )
}
