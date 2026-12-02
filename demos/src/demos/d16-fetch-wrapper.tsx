import { Fragment, useState } from 'react'
import type { Formation } from '../../../mock-api/data'

export const titre = 'D16 · FetchWrapper typé'
export const objectif = 'Savoir centraliser dans un seul wrapper les en-têtes, le jeton et la conversion d’un statut d’erreur en exception, pour qu’aucun composant ne s’en charge.'

class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface Options { methode?: string; corps?: unknown; jeton?: string }

// Premier métier du wrapper : poser les en-têtes de chaque requête
function entetes(options: Options): Headers {
  const headers = new Headers({ Accept: 'application/json' })
  if (options.corps !== undefined) headers.set('Content-Type', 'application/json')
  if (options.jeton) headers.set('Authorization', `Bearer ${options.jeton}`)
  return headers
}

// Générique : l'appelant dit ce qu'il attend, TS le vérifie à l'usage (pas à l'exécution !)
export async function http<T>(url: string, options: Options = {}): Promise<T> {
  const reponse = await fetch(url, {
    method: options.methode ?? 'GET',
    headers: entetes(options),
    body: options.corps === undefined ? undefined : JSON.stringify(options.corps),
  })
  // Deuxième métier : un statut d'erreur devient une exception
  if (!reponse.ok) {
    const corps = await reponse.json().catch(() => ({}))
    throw new HttpError(reponse.status, corps.message ?? reponse.statusText)
  }
  return reponse.json() as Promise<T>
}

const API = '/kinto/v1/buckets/catalogue/collections/formations/records'
const modif = { methode: 'PATCH', corps: { data: { places: 40 } } }

// Dans l'ordre des slides : les en-têtes et le jeton d'abord, le statut d'erreur ensuite
export const requetes: { libelle: string; url: string; options: Options }[] = [
  { libelle: 'GET /records', url: API, options: {} },
  { libelle: 'PATCH /records/f1 sans jeton', url: `${API}/f1`, options: modif },
  { libelle: 'PATCH /records/f1 avec jeton', url: `${API}/f1`, options: { ...modif, jeton: 'demo' } },
  { libelle: 'GET /records/zzz (inexistante)', url: `${API}/zzz`, options: {} },
]

type Resultat = { donnees: Formation | Formation[] } | { erreur: unknown }

export default function DemoFetchWrapper() {
  const [choix, setChoix] = useState<number>()
  const [resultat, setResultat] = useState<Resultat>()
  const [enCours, setEnCours] = useState(false)
  const requete = choix === undefined ? undefined : requetes[choix]

  const choisir = (i: number) => {
    setChoix(i)
    setResultat(undefined)
  }

  const envoyer = async () => {
    if (!requete) return
    setEnCours(true)
    try {
      const { data } = await http<{ data: Formation | Formation[] }>(requete.url, requete.options)
      setResultat({ donnees: data })
    } catch (erreur) {
      setResultat({ erreur })
    }
    setEnCours(false)
  }

  return (
    <div className="carte">
      <p>1. Choisir une requête : ses en-têtes s’affichent, rien n’est encore envoyé.</p>
      {requetes.map((r, i) => (
        <Fragment key={r.libelle}>
          <button onClick={() => choisir(i)} disabled={enCours}>
            {r.libelle}
          </button>{' '}
        </Fragment>
      ))}

      {requete && (
        <>
          <h3>Requête préparée par http()</h3>
          <p>
            <code>
              {requete.options.methode ?? 'GET'} {requete.url}
            </code>
          </p>
          <dl>
            {[...entetes(requete.options)].map(([nom, valeur]) => (
              <Fragment key={nom}>
                <dt>{nom}</dt>
                <dd>
                  <code>{valeur}</code>
                </dd>
              </Fragment>
            ))}
            {requete.options.corps !== undefined && (
              <>
                <dt>corps</dt>
                <dd>
                  <code>{JSON.stringify(requete.options.corps)}</code>
                </dd>
              </>
            )}
          </dl>
          <p>
            2.{' '}
            <button onClick={envoyer} disabled={enCours}>
              {enCours ? 'Envoi…' : 'Envoyer la requête'}
            </button>
          </p>
        </>
      )}

      {resultat && <Reponse resultat={resultat} />}
    </div>
  )
}

// Ce que voit l'appelant de http() : des données, ou une exception
function Reponse({ resultat }: { resultat: Resultat }) {
  if ('donnees' in resultat) {
    const d = resultat.donnees
    return (
      <>
        <h3>Réponse</h3>
        <dl>
          <dt>Statut HTTP</dt>
          <dd>200, reponse.ok vaut true</dd> {/* http() ne renvoie que les données : le mock répond 200 à chaque succès */}
          <dt>http() renvoie</dt>
          <dd>{Array.isArray(d) ? `une liste de ${d.length} formations` : `la formation « ${d.intitule} », ${d.places} places`}</dd>
        </dl>
      </>
    )
  }
  const e = resultat.erreur
  return (
    <>
      <h3>Réponse</h3>
      {e instanceof HttpError ? (
        <dl className="erreur">
          <dt>Statut HTTP</dt>
          <dd>{e.status}, reponse.ok vaut false</dd>
          <dt>http() lève</dt>
          <dd>une HttpError</dd>
          <dt>e.status</dt>
          <dd>
            <code>{e.status}</code>
          </dd>
          <dt>e.message</dt>
          <dd>
            <code>{e.message}</code>
          </dd>
        </dl>
      ) : (
        <p className="erreur">http() lève : {String(e)}</p>
      )}
    </>
  )
}
