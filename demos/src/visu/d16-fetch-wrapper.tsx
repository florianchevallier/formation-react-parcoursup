import { useState, type SyntheticEvent } from 'react'
import source from '../demos/d16-fetch-wrapper.tsx?raw'
import DemoFetchWrapper, { requetes } from '../demos/d16-fetch-wrapper'
import { CodeSource, ligneDe } from './CodeSource'
import { useEspionFetch } from './espion-fetch'

type Requete = (typeof requetes)[number]
type Etape =
  | { type: 'choix'; requete: Requete; avant?: number }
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
  rangeErreur: ligneDe(source, 'setResultat({ erreur })'),
  clicChoix: ligneDe(source, 'onClick={() => choisir(i)}'),
  setChoix: ligneDe(source, 'setChoix(i)'),
  effaceResultat: ligneDe(source, 'setResultat(undefined)'),
  rendEntetes: ligneDe(source, '[...entetes(requete.options)]'),
  clicEnvoyer: ligneDe(source, 'onClick={envoyer}'),
  enCours: ligneDe(source, 'setEnCours(true)'),
  finEnCours: ligneDe(source, 'setEnCours(false)'),
  rendReponse: ligneDe(source, '<Reponse resultat='),
}

export default function VisuFetchWrapper() {
  const [etape, setEtape] = useState<Etape>()

  // Un clic sur un bouton de requête : on retient laquelle (le texte du bouton est son libellé) et la précédente
  const noter = (e: SyntheticEvent) => {
    const i = requetes.findIndex((r) => r.libelle === (e.target as Element).closest('button')?.textContent)
    if (i !== -1) setEtape((avant) => ({ type: 'choix', requete: requetes[i], avant: avant && requetes.indexOf(avant.requete) }))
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
    reperes = { [L.clicChoix]: 1, [L.setChoix]: 2, [L.effaceResultat]: 2, [L.rendEntetes]: 3, [L.accept]: 4 }
    if (etape.requete.options.corps !== undefined) reperes[L.contentType] = 4
    if (etape.requete.options.jeton) reperes[L.jeton] = 4
  } else if (etape?.type === 'envoi') {
    reperes = { [L.clicEnvoyer]: 1, [L.enCours]: 1, [L.appel]: 2, [L.fetch]: 2, [L.testOk]: 3 }
    if (etape.ok === true) Object.assign(reperes, { [L.retour]: 4, [L.rangeDonnees]: 4 })
    if (etape.ok === false) Object.assign(reperes, { [L.lireMessage]: 4, [L.throw]: 4, [L.catch]: 4, [L.rangeErreur]: 4 })
    if (etape.ok !== undefined) Object.assign(reperes, { [L.finEnCours]: 5, [L.rendReponse]: 5 })
  }

  const indice = etape && requetes.indexOf(etape.requete)

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noter}>
          <DemoFetchWrapper />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!etape ? (
          <p className="consigne">Choisissez une requête.</p>
        ) : etape.type === 'choix' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle choisir({indice})</strong> (ligne {L.clicChoix}).
              </div>
            </li>
            <li>
              <div>
                <strong>setChoix({indice}) range l’indice dans le state</strong> (ligne {L.setChoix}), <code>setResultat(undefined)</code>{' '}
                efface la réponse précédente (ligne {L.effaceResultat}).
                <code className="valeur">
                  choix : {etape.avant ?? 'undefined'} → {indice}
                </code>
              </div>
            </li>
            <li>
              <div>
                <strong>React redessine : le rendu appelle entetes()</strong> (ligne {L.rendEntetes}) pour lister les en-têtes de «{' '}
                {etape.requete.libelle} ».
              </div>
            </li>
            <li>
              <div>
                <strong>entetes() pose les en-têtes</strong> : <code>Accept</code> toujours (ligne {L.accept}),{' '}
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
                )}{' '}
                Aucun fetch n’est parti : seul <code>envoyer</code> appelle <code>http()</code> (ligne {L.appel}).
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle envoyer</strong> (ligne {L.clicEnvoyer}). <code>setEnCours(true)</code> (ligne {L.enCours}) désactive
                les boutons pendant l’envoi.
              </div>
            </li>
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
                  {L.throw}). Le <code>catch</code> d’envoyer la reçoit (ligne {L.catch}) et la range dans le state (ligne {L.rangeErreur}) :
                  une seule règle, écrite une fois dans http().
                </div>
              </li>
            )}
            {etape.ok !== undefined && (
              <li>
                <div>
                  <strong>setEnCours(false) réactive les boutons</strong> (ligne {L.finEnCours}). React redessine et affiche{' '}
                  <code>&lt;Reponse /&gt;</code> (ligne {L.rendReponse}).
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function entetes')} fin={L.rendReponse} reperes={reperes} />
    </div>
  )
}
