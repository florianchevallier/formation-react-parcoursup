import { useState, type SyntheticEvent } from 'react'
import source from '../demos/d16-fetch-wrapper.tsx?raw'
import DemoFetchWrapper, { requetes } from '../demos/d16-fetch-wrapper'
import { CodeSource, ligneDe } from './CodeSource'
import { useEspionFetch } from './espion-fetch'

type Requete = (typeof requetes)[number]
type Etape =
  | { type: 'choix'; requete: Requete }
  | { type: 'envoi'; requete: Requete; methode?: string; entetes?: [string, string][]; status?: number; ok?: boolean }

const L = {
  accept: ligneDe(source, 'new Headers({ Accept'),
  contentType: ligneDe(source, "headers.set('Content-Type'"),
  jeton: ligneDe(source, "headers.set('Authorization'"),
  appel: ligneDe(source, 'await http<'),
  fetch: ligneDe(source, 'await fetch(url'),
  testOk: ligneDe(source, 'if (!reponse.ok)'),
  lireMessage: ligneDe(source, 'reponse.json().catch'),
  throw: ligneDe(source, 'throw new HttpError'),
  retour: ligneDe(source, 'return reponse.json()'),
  rangeDonnees: ligneDe(source, 'setResultat({ donnees'),
  catch: ligneDe(source, '} catch (erreur)'),
}

export default function VisuFetchWrapper() {
  const [etape, setEtape] = useState<Etape>()

  // Un clic sur un bouton de requête : on retient laquelle (le texte du bouton est son libellé)
  const noter = (e: SyntheticEvent) => {
    const requete = requetes.find((r) => r.libelle === (e.target as Element).closest('button')?.textContent)
    if (requete) setEtape({ type: 'choix', requete })
  }

  // Le fetch lancé par http() : méthode, en-têtes, puis statut reçu
  useEspionFetch((ev) => {
    setEtape((avant) => {
      if (!avant) return avant
      if (ev.type === 'depart')
        return { type: 'envoi', requete: avant.requete, methode: ev.init?.method, entetes: [...new Headers(ev.init?.headers)] }
      if (ev.type === 'reponse' && avant.type === 'envoi') return { ...avant, status: ev.status, ok: ev.ok }
      return avant
    })
  })

  let reperes: Record<number, number> = {}
  if (etape?.type === 'choix') {
    reperes = { [L.accept]: 1 }
    if (etape.requete.options.corps !== undefined) reperes[L.contentType] = 1
    if (etape.requete.options.jeton) reperes[L.jeton] = 1
  } else if (etape?.type === 'envoi') {
    reperes = { [L.appel]: 1, [L.fetch]: 1, [L.testOk]: 2 }
    if (etape.ok === true) Object.assign(reperes, { [L.retour]: 3, [L.rangeDonnees]: 3 })
    if (etape.ok === false) Object.assign(reperes, { [L.lireMessage]: 3, [L.throw]: 3, [L.catch]: 3 })
  }

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noter}>
          <DemoFetchWrapper />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!etape ? (
          <p className="consigne">Choisissez une requête, puis envoyez-la : le code à droite montre ce que fait http() à chaque étape.</p>
        ) : etape.type === 'choix' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>entetes() prépare les en-têtes</strong> de « {etape.requete.libelle} » : <code>Accept</code> toujours (ligne {L.accept}),{' '}
                {etape.requete.options.corps !== undefined ? (
                  <>
                    <code>Content-Type</code> car il y a un corps (ligne {L.contentType}),{' '}
                  </>
                ) : (
                  'pas de Content-Type car pas de corps, '
                )}
                {etape.requete.options.jeton ? (
                  <>
                    <code>Authorization</code> car il y a un jeton (ligne {L.jeton}).
                  </>
                ) : (
                  'pas d’Authorization car pas de jeton.'
                )}
              </div>
            </li>
            <li>
              <div>
                <strong>Rien n’est encore parti.</strong> Cliquez « Envoyer la requête ».
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>envoyer appelle http()</strong> (ligne {L.appel}), qui appelle <code>fetch</code> (ligne {L.fetch}) :
                <code className="valeur">
                  {`${etape.methode} ${etape.requete.url}\n${(etape.entetes ?? []).map(([nom, valeur]) => `${nom}: ${valeur}`).join('\n')}`}
                </code>
              </div>
            </li>
            <li>
              <div>
                {etape.status === undefined ? (
                  <strong>En attente de la réponse…</strong>
                ) : (
                  <>
                    <strong>Le serveur répond {etape.status}</strong>, donc <code>reponse.ok</code> vaut {String(etape.ok)} (ok veut dire : statut
                    entre 200 et 299). fetch ne lève rien dans les deux cas : c’est le test de la ligne {L.testOk} qui décide.
                  </>
                )}
              </div>
            </li>
            {etape.ok === true && (
              <li>
                <div>
                  <strong>http() renvoie les données</strong> (ligne {L.retour}). envoyer les range dans le state (ligne {L.rangeDonnees}) : le
                  composant n’a jamais vu le statut.
                </div>
              </li>
            )}
            {etape.ok === false && (
              <li>
                <div>
                  <strong>http() lance une HttpError</strong> avec le statut {etape.status} et le message du corps (lignes {L.lireMessage} et{' '}
                  {L.throw}). Le <code>catch</code> d’envoyer la reçoit (ligne {L.catch}) : une seule règle, écrite une fois dans http().
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function entetes')} fin={ligneDe(source, 'setEnCours(false)') + 1} reperes={reperes} />
    </div>
  )
}
