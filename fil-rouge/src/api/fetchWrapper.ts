const API_URL = '/kinto/v1/buckets/catalogue/collections'

// Le fetch de chaque page, écrit une seule fois : en-têtes, jeton, test de reponse.ok, puis le champ data de Kinto.
export async function requete<T>(chemin: string, init: RequestInit = {}, jeton?: string): Promise<T> {
  const reponse = await fetch(API_URL + chemin, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) },
  })
  // Le corps d'une erreur Kinto porte un message ; une page d'erreur en texte n'est pas du JSON : corps vaut alors undefined
  const corps = await reponse.json().catch(() => undefined)
  if (!reponse.ok) throw new Error(corps?.message ?? `HTTP ${reponse.status}`)
  return corps.data
}
