import { useRef, useState, type SyntheticEvent } from 'react'
import source from '../demos/d51-course-requetes.tsx?raw'
import DemoCourse from '../demos/d51-course-requetes'
import { CodeSource, ligneDe } from './CodeSource'
import { useEspionFetch } from './espion-fetch'

type Sorte = 'clic' | 'case' | 'depart' | 'nettoyage' | 'reponse' | 'annulee'
interface Evenement {
  n: number
  sorte: Sorte
  id?: string
  t: number
  signal?: boolean
  // clic : l'id demandé avant le clic ; case : la nouvelle valeur d'annuler
  avant?: string
  coche?: boolean
}

const L = {
  depart: ligneDe(source, 'fetch(urlLente(id)'),
  nettoyage: ligneDe(source, 'return () => controleur.abort()'),
  reponse: ligneDe(source, 'setAffichee(`'),
  annulee: ligneDe(source, '.catch(() => {})'),
  signal: ligneDe(source, 'const signal = annuler'),
  deps: ligneDe(source, '}, [id, annuler])'),
  sansId: ligneDe(source, 'if (!id) return'),
  case: ligneDe(source, 'setAnnuler(e.target.checked)'),
  f1: ligneDe(source, "setId('f1')"),
  f3: ligneDe(source, "setId('f3')"),
}

function lignesDe(e: Evenement): number[] {
  switch (e.sorte) {
    case 'clic':
      return e.avant === e.id ? [e.id === 'f1' ? L.f1 : L.f3] : [e.id === 'f1' ? L.f1 : L.f3, L.deps]
    case 'case':
      return e.id ? [L.case, L.deps] : [L.case, L.deps, L.sansId]
    case 'depart':
      return [L.depart, L.signal]
    default:
      return [L[e.sorte]]
  }
}

const idDe = (url: string) => /\/lent\/(\w+)/.exec(url)?.[1] ?? '?'
const enAttente = (journal: Evenement[]) =>
  journal.filter((e) => e.sorte === 'depart' && !journal.some((f) => f.n === e.n && (f.sorte === 'reponse' || f.sorte === 'annulee')))

function texte(e: Evenement, journal: Evenement[]) {
  const demandee = journal.findLast((f) => f.sorte === 'depart' && f.t <= e.t)?.id
  switch (e.sorte) {
    case 'clic':
      return e.avant === e.id ? (
        <>
          <strong>Le clic appelle setId('{e.id}')</strong> (ligne {lignesDe(e)[0]}), mais id vaut déjà {e.id} : React ne redessine pas,
          l’effet ne repart pas.
        </>
      ) : (
        <>
          <strong>Le clic appelle setId('{e.id}')</strong> (ligne {lignesDe(e)[0]}) : id passe de {e.avant ?? 'undefined'} à {e.id}. id est
          une dépendance de l’effet (ligne {L.deps}) : après le rendu, React relance l’effet.
        </>
      )
    case 'case':
      return (
        <>
          <strong>La case appelle setAnnuler({String(e.coche)})</strong> (ligne {L.case}) : annuler passe de {String(!e.coche)} à{' '}
          {String(e.coche)}. annuler est une dépendance de l’effet (ligne {L.deps}) : React le relance
          {e.id ? `, et la requête ${e.id} repart.` : `, mais il s’arrête aussitôt (ligne ${L.sansId}) : aucune formation n’est demandée.`}
        </>
      )
    case 'depart':
      return (
        <>
          <strong>La requête {e.id} part</strong> (ligne {L.depart}),{' '}
          {e.signal ? (
            <>avec le signal du contrôleur (ligne {L.signal}).</>
          ) : (
            <>sans signal : rien ne pourra l’arrêter (ligne {L.signal}).</>
          )}
        </>
      )
    case 'nettoyage':
      return (
        <>
          <strong>L’effet change : React lance d’abord le nettoyage</strong> de l’ancien (ligne {L.nettoyage}), qui appelle{' '}
          <code>abort()</code>. {e.signal ? `La requête ${e.id} est annulée.` : `Sans signal, la requête ${e.id} n’en sait rien et continue.`}
        </>
      )
    case 'reponse':
      return (
        <>
          <strong>{e.id} répond</strong> : <code>setAffichee</code> (ligne {L.reponse}) écrit {e.id} à l’écran.
          {demandee !== e.id && <span className="erreur"> Mais la formation demandée est {demandee} : l’ancienne réponse écrase la bonne.</span>}
        </>
      )
    case 'annulee':
      return (
        <>
          <strong>{e.id} est annulée</strong> : fetch échoue, le <code>catch</code> l’ignore (ligne {L.annulee}). L’écran garde la bonne
          formation.
        </>
      )
  }
}

export default function VisuCourse() {
  const [journal, setJournal] = useState<Evenement[]>([])
  // L'id demandé à la démo, recopié à chaque clic sur un bouton
  const idDemande = useRef<string>(undefined)

  // Un geste ouvre une nouvelle série si plus aucune requête n'attend, sinon il s'ajoute à la série en cours
  const ajouterGeste = (e: Evenement) => setJournal((j) => (enAttente(j).length === 0 ? [e] : [...j, e]))

  const noterClic = (ev: SyntheticEvent) => {
    const id = /Ouvrir (f\d)/.exec((ev.target as Element).closest('button')?.textContent ?? '')?.[1]
    if (!id) return
    const avant = idDemande.current
    idDemande.current = id
    ajouterGeste({ n: 0, sorte: 'clic', id, avant, t: performance.now() })
  }

  const noterCase = (ev: SyntheticEvent) => {
    const cible = ev.target as HTMLInputElement
    if (cible.type !== 'checkbox') return
    ajouterGeste({ n: 0, sorte: 'case', id: idDemande.current, coche: cible.checked, t: performance.now() })
  }

  useEspionFetch((ev) => {
    const t = performance.now()
    const id = idDe(ev.url)
    setJournal((j) => {
      if (ev.type === 'depart') {
        const signal = ev.init?.signal != null
        // Une requête part alors qu'une autre attend : l'effet a été nettoyé juste avant
        const nettoyages = enAttente(j).map((a): Evenement => ({ n: a.n, sorte: 'nettoyage', id: a.id, t, signal: a.signal }))
        return [...j, ...nettoyages, { n: ev.n, sorte: 'depart', id, t, signal }]
      }
      return [...j, { n: ev.n, sorte: ev.type === 'reponse' ? 'reponse' : 'annulee', id, t }]
    })
  })

  const t0 = journal[0]?.t ?? 0
  const reperes: Record<number, number> = {}
  journal.forEach((e, i) => {
    for (const ligne of lignesDe(e)) reperes[ligne] = i + 1
  })

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noterClic} onChangeCapture={noterCase}>
          <DemoCourse />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {journal.length === 0 ? (
          <p className="consigne">Cliquez « Ouvrir f1 » puis tout de suite « Ouvrir f3 », une fois sans la case, une fois avec.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {journal.map((e, i) => (
              <li key={i}>
                <div>
                  <small>+{((e.t - t0) / 1000).toFixed(1).replace('.', ',')} s</small> · {texte(e, journal)}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'const DELAIS')} reperes={reperes} />
    </div>
  )
}
