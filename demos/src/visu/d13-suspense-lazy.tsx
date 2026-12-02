import { useState, type MouseEvent } from 'react'
import source from '../demos/d13-suspense-lazy.tsx?raw'
import DemoSuspense from '../demos/d13-suspense-lazy'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

type Zone = 'lazy' | 'use'
type Phase = 'clic' | 'attente' | 'fini'

interface Trace {
  zone: Zone
  phase: Phase
  debut: number
  ms?: number
  // Nombre de formations affichées (zone use)
  nombre?: number
}

const FALLBACK = { lazy: 'Téléchargement du code…', use: 'Chargement des données…' }

export default function VisuSuspense() {
  const [trace, setTrace] = useState<Trace | null>(null)

  // Quel bouton : celui de la carte du haut (lazy) ou du bas (use)
  function clic(e: MouseEvent<HTMLDivElement>) {
    const bouton = (e.target as HTMLElement).closest('button')
    const carte = bouton?.closest('.carte')
    if (!bouton || !carte) return
    const zone: Zone = carte === e.currentTarget.querySelector('.carte') ? 'lazy' : 'use'
    // Le composant lazy déjà affiché : le clic ne change rien
    if (zone === 'lazy' && carte.querySelector('button ~ *')) return
    setTrace({ zone, phase: 'clic', debut: performance.now() })
  }

  // On lit dans la carte concernée si le fallback est affiché, puis s'il a laissé la place au contenu
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    if (!trace || trace.phase === 'fini') return
    const carte = racine.querySelectorAll('.carte')[trace.zone === 'lazy' ? 0 : 1]
    if (!carte) return
    if (carte.textContent?.includes(FALLBACK[trace.zone])) {
      if (trace.phase === 'clic') setTrace({ ...trace, phase: 'attente' })
    } else if (carte.querySelector('button ~ *')) {
      setTrace({ ...trace, phase: 'fini', ms: Math.round(performance.now() - trace.debut), nombre: carte.querySelectorAll('li').length })
    }
  })

  const l = {
    lazy: ligneDe(source, 'const GrosComposant = lazy'),
    importer: ligneDe(source, "return import('./d03"),
    afficher: ligneDe(source, 'setAfficher(true)'),
    suspenseLazy: ligneDe(source, `fallback={<p>${FALLBACK.lazy}`),
    gros: ligneDe(source, '<GrosComposant />'),
    charger: ligneDe(source, 'setPromesse(chargerFormations())'),
    fetch: ligneDe(source, "fetch('/kinto"),
    use: ligneDe(source, 'const formations = use(promesse)'),
    suspenseUse: ligneDe(source, `fallback={<p>${FALLBACK.use}`),
    map: ligneDe(source, 'formations.map('),
  }

  let reperes: Record<number, number> = {}
  if (trace?.zone === 'lazy') {
    reperes = { [l.afficher]: 1, [l.gros]: 1 }
    if (trace.phase !== 'clic') reperes = { ...reperes, [l.lazy]: 2, [l.importer]: 2, [l.suspenseLazy]: 2 }
    if (trace.phase === 'fini') reperes = { ...reperes, [l.gros]: 3 }
  } else if (trace?.zone === 'use') {
    reperes = { [l.charger]: 1, [l.fetch]: 1 }
    if (trace.phase !== 'clic') reperes = { ...reperes, [l.use]: 2, [l.suspenseUse]: 2 }
    if (trace.phase === 'fini') reperes = { ...reperes, [l.map]: 3 }
  }

  return (
    <div className="visu">
      <div>
        <div ref={ref} onClickCapture={clic}>
          <DemoSuspense />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">
            Cliquez sur un des deux boutons : le code à droite montre les lignes exécutées. Le haut attend du code, le bas attend une donnée.
          </p>
        ) : trace.zone === 'lazy' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle setAfficher(true)</strong> (ligne {l.afficher}) : React rend le <code>Suspense</code> et{' '}
                <code>&lt;GrosComposant /&gt;</code> (ligne {l.gros}).
              </div>
            </li>
            {trace.phase !== 'clic' && (
              <li>
                <div>
                  <strong>Le code de GrosComposant n’est pas encore là</strong> : <code>lazy</code> (ligne {l.lazy}) lance son téléchargement (ligne{' '}
                  {l.importer}, après 1 s d’attente simulée). Le composant « suspend » (il met son rendu en pause) : React affiche le fallback (ce qu’on
                  montre en attendant) du Suspense le plus proche, ligne {l.suspenseLazy}.
                </div>
              </li>
            )}
            {trace.phase === 'fini' && (
              <li>
                <div>
                  <strong>Le code est arrivé</strong> après {trace.ms} ms : React refait le rendu et affiche le composant de D03 à la place du fallback.
                  Un nouvel affichage ne retélécharge rien : lazy garde le module.
                </div>
              </li>
            )}
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic crée la promesse</strong> (ligne {l.charger}) : chargerFormations lance le fetch (ligne {l.fetch}) et la promesse est
                rangée dans un state. Elle naît dans le clic, pas pendant le rendu.
              </div>
            </li>
            {trace.phase !== 'clic' && (
              <li>
                <div>
                  <strong>ListeFormations appelle use(promesse)</strong> (ligne {l.use}) : la réponse n’est pas encore là, le composant suspend. React
                  affiche le fallback du Suspense, ligne {l.suspenseUse}.
                </div>
              </li>
            )}
            {trace.phase === 'fini' && (
              <li>
                <div>
                  <strong>La promesse est résolue</strong> après {trace.ms} ms : React refait le rendu, <code>use</code> renvoie le tableau et la liste
                  s’affiche (ligne {l.map}) : {trace.nombre} formations.
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'const GrosComposant = lazy') - 1} reperes={reperes} />
    </div>
  )
}
