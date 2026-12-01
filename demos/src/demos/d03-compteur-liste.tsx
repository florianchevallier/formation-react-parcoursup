import { useState } from 'react'

export const titre = 'D3 · Composant, props, state, liste et key'
export const objectif = 'Savoir écrire un composant avec props et state, remplacer un tableau au lieu de le modifier, et donner à chaque élément de liste une key stable.'

// Un composant = une fonction qui reçoit des props et renvoie du JSX
function Compteur({ libelle, depart = 0 }: { libelle: string; depart?: number }) {
  const [valeur, setValeur] = useState(depart) // state local, propre à CETTE instance
  return (
    <p>
      {libelle} : <strong>{valeur}</strong>{' '}
      <button onClick={() => setValeur(valeur + 1)}>+1</button>{' '}
      <button onClick={() => setValeur((v) => v - 1)} disabled={valeur === 0}>
        −1
      </button>
    </p>
  )
}

export default function DemoCompteurListe() {
  const [voeux, setVoeux] = useState([
    { id: 1, nom: 'BTS SIO' },
    { id: 2, nom: 'BUT Informatique' },
  ])

  // nouveau tableau, jamais push
  const ajouter = () => setVoeux([{ id: Date.now(), nom: `Vœu ${voeux.length + 1}` }, ...voeux])
  const retirer = (id: number) => setVoeux(voeux.filter((v) => v.id !== id))

  return (
    <>
      <Compteur libelle="Places" depart={30} />
      <button onClick={ajouter}>Ajouter un vœu en tête</button>
      {voeux.length === 0 ? (
        <p>Aucun vœu.</p>
      ) : (
        <ul>
          {voeux.map((v) => (
            // key stable : essayez key={index} puis tapez dans un champ et ajoutez un vœu
            <li key={v.id}>
              {v.nom} <input aria-label={`Note pour ${v.nom}`} />{' '}
              <button onClick={() => retirer(v.id)}>Retirer</button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
