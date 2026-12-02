import { useState } from 'react'
import source from '../demos/d51-course-requetes.tsx?raw'
import DemoCourse from '../demos/d51-course-requetes'
import { CodeSource, ligneDe } from './CodeSource'
import { useEspionFetch } from './espion-fetch'

type Sorte = 'depart' | 'nettoyage' | 'reponse' | 'annulee'
interface Evenement {
  n: number
  sorte: Sorte
  id: string
  t: number
  signal?: boolean
}

const L: Record<Sorte, number> = {
  depart: ligneDe(source, 'fetch(urlLente(id)'),
  nettoyage: ligneDe(source, 'return () => controleur.abort()'),
  reponse: ligneDe(source, 'setAffichee(`'),
  annulee: ligneDe(source, '.catch(() => {})'),
}
const ligneSignal = ligneDe(source, 'const signal = annuler')

const idDe = (url: string) => /\/lent\/(\w+)/.exec(url)?.[1] ?? '?'
const enAttente = (journal: Evenement[]) =>
  journal.filter((e) => e.sorte === 'depart' && !journal.some((f) => f.n === e.n && (f.sorte === 'reponse' || f.sorte === 'annulee')))

function texte(e: Evenement, journal: Evenement[]) {
  const demandee = journal.findLast((f) => f.sorte === 'depart' && f.t <= e.t)?.id
  switch (e.sorte) {
    case 'depart':
      return (
        <>
          <strong>La requête {e.id} part</strong> (ligne {L.depart}),{' '}
          {e.signal ? (
            <>avec le signal du contrôleur (ligne {ligneSignal}).</>
          ) : (
            <>sans signal : rien ne pourra l’arrêter (ligne {ligneSignal}).</>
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

  useEspionFetch((ev) => {
    const t = performance.now()
    const id = idDe(ev.url)
    setJournal((j) => {
      if (ev.type === 'depart') {
        const signal = ev.init?.signal != null
        // Une requête part alors qu'une autre attend : l'effet a été nettoyé juste avant. Sinon, nouvelle série.
        const attente = enAttente(j)
        if (attente.length === 0) return [{ n: ev.n, sorte: 'depart', id, t, signal }]
        const nettoyages = attente.map((a): Evenement => ({ n: a.n, sorte: 'nettoyage', id: a.id, t, signal: a.signal }))
        return [...j, ...nettoyages, { n: ev.n, sorte: 'depart', id, t, signal }]
      }
      return [...j, { n: ev.n, sorte: ev.type === 'reponse' ? 'reponse' : 'annulee', id, t }]
    })
  })

  const t0 = journal[0]?.t ?? 0
  const reperes: Record<number, number> = {}
  journal.forEach((e, i) => {
    reperes[L[e.sorte]] = i + 1
    if (e.sorte === 'depart') reperes[ligneSignal] = i + 1
  })

  return (
    <div className="visu">
      <div>
        <DemoCourse />

        <h2>Ce qui vient de se passer</h2>
        {journal.length === 0 ? (
          <p className="consigne">
            Cliquez « Ouvrir f1 » puis tout de suite « Ouvrir f3 », une fois sans la case, une fois avec : le code à droite suit chaque
            requête.
          </p>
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
