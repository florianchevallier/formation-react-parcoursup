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

export function creerFetchWrapper(baseUrl: string, lireJeton: () => string | undefined, options: OptionsFetchWrapper = {}) {
  async function requete<T>(chemin: string, init: RequestInit = {}, rejouee = false): Promise<T> {
    const headers = new Headers(init.headers)
    headers.set('Accept', 'application/json')
    if (init.body) headers.set('Content-Type', 'application/json')
    // Lu à chaque requête : le jeton change quand Keycloak le renouvelle
    const jeton = lireJeton()
    if (jeton) headers.set('Authorization', `Bearer ${jeton}`)

    // Bonus 2 : la requête s'arrête au premier des deux, le signal de l'appelant ou le minuteur
    let signal = init.signal
    if (options.delaiMs) {
      const minuteur = AbortSignal.timeout(options.delaiMs)
      if (signal) signal = AbortSignal.any([signal, minuteur])
      else signal = minuteur
    }

    const reponse = await fetch(`${baseUrl}${chemin}`, { ...init, headers, signal })

    // Un 204 n'a pas de corps ; une page d'erreur en texte (502) n'est pas du JSON : corps vaut alors undefined
    let corps: unknown = undefined
    if (reponse.status !== 204) corps = await reponse.json().catch(() => undefined)

    // Bonus 3 : un seul essai de plus, sinon une boucle infinie si le renouvellement échoue
    if (reponse.status === 401 && options.surNonAutorise && !rejouee) {
      await options.surNonAutorise()
      return requete<T>(chemin, init, true)
    }
    if (!reponse.ok) {
      const erreurApi = corps as { message?: string } | undefined
      const message = erreurApi?.message ?? reponse.statusText
      throw new HttpError(reponse.status, message, corps)
    }
    return corps as T
  }

  return {
    get: <T>(chemin: string, signal?: AbortSignal) => requete<T>(chemin, { signal }),
    patch: <T>(chemin: string, donnees: unknown, signal?: AbortSignal) =>
      requete<T>(chemin, { method: 'PATCH', body: JSON.stringify(donnees), signal }),
    // Bonus 1
    post: <T>(chemin: string, donnees: unknown, signal?: AbortSignal) =>
      requete<T>(chemin, { method: 'POST', body: JSON.stringify(donnees), signal }),
  }
}

export type FetchWrapper = ReturnType<typeof creerFetchWrapper>
