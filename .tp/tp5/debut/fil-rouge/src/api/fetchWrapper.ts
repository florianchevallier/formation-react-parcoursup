export class HttpError extends Error {
  readonly status: number
  readonly corps: unknown

  // erasableSyntaxOnly interdit `constructor(public status: number)` : on déclare les champs à la main.
  constructor(status: number, message: string, corps: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.corps = corps
  }
}

export interface OptionsFetchWrapper {
  /** Bonus 2 : au-delà de ce délai, la requête est annulée (TimeoutError). */
  delaiMs?: number
  /** Bonus 3 : appelée une fois sur un 401 (renouveler le jeton) ; la requête est ensuite rejouée une seule fois. */
  surNonAutorise?: () => Promise<void>
}

// TODO TP5 (voir ENONCE.md, « À faire ») :
// 1. Une fonction interne requete<T>(chemin, init) partagée par get et patch.
// 2. En-têtes : Accept: application/json ; Content-Type: application/json s'il y a un corps ;
//    Authorization: Bearer <jeton> si lireJeton() renvoie un jeton (appelée à chaque requête).
// 3. patch<T>(chemin, donnees) : méthode PATCH, corps JSON.stringify(donnees).
// 4. Un 204 n'a pas de corps : ne pas le lire.
// 5. Une réponse d'erreur qui n'est pas du JSON (502 en texte) donne quand même une HttpError.
// 6. Le signal reste transmis à fetch.
// Bonus (ENONCE.md) : post, delaiMs, surNonAutorise
export function creerFetchWrapper(baseUrl: string, lireJeton: () => string | undefined, options: OptionsFetchWrapper = {}) {
  void lireJeton
  void options
  return {
    // Version de départ : pas d'en-têtes, et reponse.json() échoue si le corps n'est pas du JSON.
    get: async <T>(chemin: string, signal?: AbortSignal): Promise<T> => {
      const reponse = await fetch(`${baseUrl}${chemin}`, { signal })
      const corps = await reponse.json()
      if (!reponse.ok) throw new HttpError(reponse.status, corps.message ?? reponse.statusText, corps)
      return corps as T
    },
    patch: async <T>(chemin: string, donnees: unknown, signal?: AbortSignal): Promise<T> => {
      void chemin
      void donnees
      void signal
      throw new Error('TODO TP5 : patch')
    },
    post: async <T>(chemin: string, donnees: unknown, signal?: AbortSignal): Promise<T> => {
      void chemin
      void donnees
      void signal
      throw new Error('TODO TP5 bonus : post')
    },
  }
}

export type FetchWrapper = ReturnType<typeof creerFetchWrapper>
