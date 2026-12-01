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

// Version simple, suffisante pour le TP4 : elle envoie la requête, renvoie le JSON, et lève une HttpError
// si la réponse n'est pas un succès. Le TP5 la complète (en-têtes, erreurs qui ne sont pas du JSON…).
export function creerFetchWrapper(baseUrl: string, lireJeton: () => string | undefined) {
  async function requete<T>(chemin: string, init: RequestInit = {}): Promise<T> {
    const jeton = lireJeton()
    const headers = new Headers({ 'Content-Type': 'application/json' })
    if (jeton) headers.set('Authorization', `Bearer ${jeton}`)
    const reponse = await fetch(`${baseUrl}${chemin}`, { ...init, headers })
    const corps = (await reponse.json()) as { message?: string }
    if (!reponse.ok) throw new HttpError(reponse.status, corps.message ?? reponse.statusText, corps)
    return corps as T
  }

  return {
    get: <T>(chemin: string, signal?: AbortSignal) => requete<T>(chemin, { signal }),
    patch: <T>(chemin: string, donnees: unknown, signal?: AbortSignal) =>
      requete<T>(chemin, { method: 'PATCH', body: JSON.stringify(donnees), signal }),
  }
}

export type FetchWrapper = ReturnType<typeof creerFetchWrapper>
