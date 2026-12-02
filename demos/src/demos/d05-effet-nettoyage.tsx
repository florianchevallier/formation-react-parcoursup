import { useState } from 'react'

export const titre = 'TP · Une horloge à deux vitesses'
export const objectif = 'Actualiser l’heure à la cadence choisie et arrêter les tops au démontage.'

function Horloge() {
  const [heure] = useState(() => new Date())
  const [delai, setDelai] = useState(1000)

  // TODO : récupérer setHeure et écrire l’effet qui met l’heure à jour.
  return (
    <>
      <p>{heure.toLocaleTimeString('fr-FR')}</p>
      <p>Cadence : {delai / 1000} s</p>
      <button onClick={() => setDelai(1000)}>1 seconde</button>
      <button onClick={() => setDelai(3000)}>3 secondes</button>
    </>
  )
}

export default function DemoEffet() {
  const [visible, setVisible] = useState(true)
  return (
    <div className="carte">
      <button onClick={() => setVisible(!visible)}>{visible ? 'Démonter' : 'Monter'} l’horloge</button>
      {visible && <Horloge />}
    </div>
  )
}
