import { useEffect, useState } from 'react'

export const titre = 'D37 · La closure périmée'
export const objectif = 'Comprendre qu’une fonction voit les valeurs du rendu où elle est née, et savoir corriger un timer bloqué avec setX((x) => …).'

function CompteurBloque() {
  const [valeur, setValeur] = useState(0)
  useEffect(() => {
    // Piège : la fonction a capturé `valeur` du PREMIER rendu (0) : 0 + 1, pour toujours
    const id = setInterval(() => setValeur(valeur + 1), 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bug volontaire
  }, [])
  return <p>Bloqué : {valeur}</p>
}

function CompteurCorrige() {
  const [valeur, setValeur] = useState(0)
  useEffect(() => {
    // Correction : la forme fonctionnelle part toujours de la dernière valeur
    const id = setInterval(() => setValeur((v) => v + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>Corrigé : {valeur}</p>
}

export default function DemoClosure() {
  const [message, setMessage] = useState('bonjour')
  // Chaque rendu a SES valeurs : le setTimeout affiche le message du clic, pas le message courant
  const montrerPlusTard = () => setTimeout(() => alert(`Message au moment du clic : ${message}`), 3000)
  return (
    <>
      <div className="carte">
        <CompteurBloque />
        <CompteurCorrige />
      </div>
      <div className="carte">
        <label>
          Message <input value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <button onClick={montrerPlusTard}>Afficher dans 3 s (puis modifiez le champ)</button>
      </div>
    </>
  )
}
