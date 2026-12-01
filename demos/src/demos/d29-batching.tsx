import { useState } from 'react'

export const titre = 'D29 · Plusieurs setState, un seul rendu'
export const objectif = 'Comprendre que plusieurs setState dans un clic donnent un seul rendu, et utiliser la forme fonctionnelle pour partir de la valeur la plus récente.'

export default function DemoBatching() {
  const [places, setPlaces] = useState(30)
  const [inscrits, setInscrits] = useState(0)
  console.log('rendu', { places, inscrits }) // un rendu par clic (doublé en dev par StrictMode)

  const inscrire = () => {
    setPlaces(places - 1)
    setInscrits(inscrits + 1)
    console.log('juste après les set :', places) // encore l'ancienne valeur
  }
  const inscrireDeuxFois = () => {
    setInscrits(inscrits + 1)
    setInscrits(inscrits + 1) // la même valeur lue deux fois : +1 seulement
    setPlaces((p) => p - 1)
    setPlaces((p) => p - 1) // forme fonctionnelle : -2
  }
  return (
    <div className="carte">
      <p>
        {places} places · {inscrits} inscrits
      </p>
      <button onClick={inscrire}>Inscrire</button> <button onClick={inscrireDeuxFois}>Inscrire deux fois</button>
    </div>
  )
}
