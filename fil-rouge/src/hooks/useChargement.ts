import { useEffect, useEffectEvent, useState } from 'react'

export type Etat<T> =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: T }
  | { statut: 'erreur'; erreur: Error }

/**
 * Lance `charger` quand `cle` change, annule la requête précédente (AbortController)
 * et ignore les réponses arrivées trop tard. `recharger()` relance le même chargement (bonus TP4).
 */
export function useChargement<T>(cle: string, charger: (signal: AbortSignal) => Promise<T>): Etat<T> & { recharger: () => void } {
  // Bonus TP4 : un numéro d'essai fait partie de la clé ; l'incrémenter relance l'effet.
  const [essai, setEssai] = useState(0)
  const cleEssai = `${cle}#${essai}`
  // On mémorise la clé avec le résultat : un résultat d'une autre clé est périmé, on affiche « chargement »
  // sans appeler setState dans l'effet (règle react-hooks/set-state-in-effect).
  const [resultat, setResultat] = useState<{ cle: string; etat: Etat<T> }>()
  // useEffectEvent (React 19.2) : lit toujours la dernière version de `charger` sans en faire une dépendance.
  const lancer = useEffectEvent(charger)

  useEffect(() => {
    const controleur = new AbortController()

    async function chargerEtRanger() {
      try {
        const donnees = await lancer(controleur.signal)
        if (controleur.signal.aborted) return
        setResultat({ cle: cleEssai, etat: { statut: 'succes', donnees } })
      } catch (e) {
        // Requête annulée par le nettoyage (la clé a changé) : ce n'est pas une erreur à afficher
        if (controleur.signal.aborted) return
        const erreur = e instanceof Error ? e : new Error(String(e))
        setResultat({ cle: cleEssai, etat: { statut: 'erreur', erreur } })
      }
    }

    void chargerEtRanger()
    return () => controleur.abort()
  }, [cleEssai])

  let etat: Etat<T> = { statut: 'chargement' }
  if (resultat !== undefined && resultat.cle === cleEssai) etat = resultat.etat

  function recharger() {
    setEssai(essai + 1)
  }

  return { ...etat, recharger }
}
