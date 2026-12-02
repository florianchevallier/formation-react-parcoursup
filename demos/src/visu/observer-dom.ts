import { useEffect, useEffectEvent, useRef } from 'react'

// Rappelle `quandChange` à chaque changement du DOM sous l'élément : la page suit la vraie démo sans la modifier
export function useObserverDom<T extends HTMLElement>(quandChange: (racine: T) => void) {
  const ref = useRef<T>(null)
  const rappel = useEffectEvent(quandChange)
  useEffect(() => {
    const racine = ref.current
    if (!racine) return
    const observateur = new MutationObserver(() => rappel(racine))
    observateur.observe(racine, { subtree: true, childList: true, characterData: true, attributes: true })
    return () => observateur.disconnect()
  }, [])
  return ref
}

// Une valeur JS lisible : { erreur: 'Intitulé trop court' }
export const montrer = (valeur: unknown) =>
  JSON.stringify(valeur, null, 1)
    .replace(/\n\s*/g, ' ')
    .replace(/"(\w+)":/g, '$1:')
    .replace(/"/g, "'")
