import { useState } from 'react'

export const titre = 'D50 · Codes HTTP : que fait le front ?'
export const objectif = 'Comprendre que fetch ne lève rien sur un 4xx ou un 5xx, et que la réaction à chaque statut est une décision d’équipe à écrire une seule fois.'

// Ce que l'interface fait pour chaque statut : c'est une décision d'équipe, pas une règle de React
export const reactions: Record<number, string> = {
  200: 'Succès : lire le corps et afficher les données',
  401: 'Session expirée : renouveler le jeton puis rejouer, sinon renvoyer vers la connexion',
  403: 'Connecté mais pas le droit : message « Accès refusé », ne pas réessayer',
  404: 'Introuvable : page 404 ou message sur place',
  409: 'Conflit (modifié par quelqu’un d’autre) : recharger et proposer de refaire la saisie',
  422: 'Données refusées par le back : afficher les erreurs sous les champs',
  500: 'Panne serveur : message générique, proposer de réessayer, journaliser',
}

export default function DemoCodesHttp() {
  const [journal, setJournal] = useState<string[]>([])

  const appeler = async (code: number) => {
    const reponse = await fetch(`/kinto/v1/demo/statut/${code}`)
    // fetch ne lève PAS d'exception sur 4xx/5xx : c'est reponse.ok qu'il faut tester
    const corps = (await reponse.json().catch(() => ({}))) as { message?: string }
    const ligne = `${reponse.status} (ok = ${reponse.ok}) « ${corps.message ?? reponse.statusText} » → ${reactions[code]}`
    setJournal((j) => [ligne, ...j])
  }

  return (
    <div className="carte">
      {Object.keys(reactions).map((code) => (
        <button key={code} onClick={() => void appeler(Number(code))}>
          {code}
        </button>
      ))}
      <ul>
        {journal.map((l, i) => (
          <li key={journal.length - i}>{l}</li>
        ))}
      </ul>
    </div>
  )
}
