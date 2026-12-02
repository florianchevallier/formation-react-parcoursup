import { useEffect, useEffectEvent } from 'react'

export type EvenementFetch =
  | { type: 'depart'; n: number; url: string; init?: RequestInit }
  | { type: 'reponse'; n: number; url: string; status: number; ok: boolean }
  | { type: 'echec'; n: number; url: string; erreur: unknown }

let compteur = 0

// Le temps que la page est affichée, chaque fetch de la démo est signalé (départ, statut, échec) sans toucher au fichier de démo
export function useEspionFetch(signaler: (e: EvenementFetch) => void) {
  const rappel = useEffectEvent(signaler)
  useEffect(() => {
    const original = globalThis.fetch
    globalThis.fetch = async (input, init) => {
      const n = ++compteur
      const url = input instanceof Request ? input.url : String(input)
      rappel({ type: 'depart', n, url, init })
      try {
        const reponse = await original(input, init)
        rappel({ type: 'reponse', n, url, status: reponse.status, ok: reponse.ok })
        return reponse
      } catch (erreur) {
        rappel({ type: 'echec', n, url, erreur })
        throw erreur
      }
    }
    return () => {
      globalThis.fetch = original
    }
  }, [])
}
