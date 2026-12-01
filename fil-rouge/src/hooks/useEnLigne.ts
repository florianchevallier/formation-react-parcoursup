import { useSyncExternalStore } from 'react'

// Bonus TP4 : s'abonner à une source extérieure à React (le navigateur) sans useEffect ni useState.
// React appelle abonner une fois, et relit lireEnLigne() à chaque événement.
function abonner(rappel: () => void) {
  window.addEventListener('online', rappel)
  window.addEventListener('offline', rappel)
  // Le désabonnement, appelé par React quand plus aucun composant n'écoute
  return () => {
    window.removeEventListener('online', rappel)
    window.removeEventListener('offline', rappel)
  }
}

function lireEnLigne() {
  return navigator.onLine
}

export function useEnLigne(): boolean {
  return useSyncExternalStore(abonner, lireEnLigne)
}
