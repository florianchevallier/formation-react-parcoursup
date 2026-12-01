import { useEffect, useState } from 'react'

export const titre = 'D5 · useEffect et nettoyage'
export const objectif = 'Comprendre qu’un effet synchronise le composant avec un système extérieur et qu’il doit se nettoyer, au démontage comme avant chaque relance.'

// Un effet synchronise le composant avec un système EXTÉRIEUR à React (timer, abonnement, réseau…)
function Horloge() {
  const [maintenant, setMaintenant] = useState(() => new Date())

  useEffect(() => {
    console.log('abonnement')
    const id = setInterval(() => setMaintenant(new Date()), 1000)
    return () => {
      console.log('nettoyage') // au démontage, et avant chaque relance
      clearInterval(id)
    }
  }, []) // [] = au montage seulement. En StrictMode (dev), React monte, démonte, remonte : regardez la console.

  return <p>{maintenant.toLocaleTimeString('fr-FR')}</p>
}

function LargeurFenetre() {
  const [largeur, setLargeur] = useState(window.innerWidth)
  useEffect(() => {
    const surRedimension = () => setLargeur(window.innerWidth)
    window.addEventListener('resize', surRedimension)
    return () => window.removeEventListener('resize', surRedimension)
  }, [])
  return <p>Largeur : {largeur}px</p>
}

export default function DemoEffet() {
  const [visible, setVisible] = useState(true)
  return (
    <div className="carte">
      <button onClick={() => setVisible(!visible)}>{visible ? 'Démonter' : 'Monter'} l’horloge</button>
      {visible && <Horloge />}
      <LargeurFenetre />
    </div>
  )
}
