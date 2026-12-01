import { useEffect, useState } from 'react'

export const titre = 'D28 · Le cycle de vie d’un effet'
export const objectif = 'Comprendre quand React lance et nettoie un effet, et raisonner en « avec quoi ce composant reste synchronisé » plutôt qu’en « quand mon code tourne ».'

// Ouvrez la console : chaque ligne dit quand React lance ou nettoie l'effet
function Abonnement({ salon }: { salon: string }) {
  useEffect(() => {
    console.log(`▶ connexion au salon ${salon}`)
    return () => console.log(`■ déconnexion du salon ${salon}`)
  }, [salon]) // salon change : nettoyage de l'ancien effet, puis nouvel effet
  return <p>Connecté au salon « {salon} »</p>
}

export default function DemoCycleEffet() {
  const [salon, setSalon] = useState('général')
  const [visible, setVisible] = useState(true)
  return (
    <div className="carte">
      <label>
        Salon{' '}
        <select value={salon} onChange={(e) => setSalon(e.target.value)}>
          <option>général</option>
          <option>react</option>
          <option>java</option>
        </select>
      </label>
      <button onClick={() => setVisible(!visible)}>{visible ? 'Démonter' : 'Monter'}</button>
      {visible && <Abonnement salon={salon} />}
    </div>
  )
}
