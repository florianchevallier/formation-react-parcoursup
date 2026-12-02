import { useState, type MouseEvent } from 'react'
import source from '../demos/d13-suspense-lazy.tsx?raw'
import DemoSuspense from '../demos/d13-suspense-lazy'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

// d03 : un geste dans le composant de D03, une fois chargé
type Zone = 'lazy' | 'use' | 'd03'
// deja : le composant lazy était déjà affiché
type Phase = 'clic' | 'attente' | 'fini' | 'deja'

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

  // Quel bouton : celui de la carte du haut (lazy), du bas (use), ou un bouton du composant de D03 chargé dans la carte du haut
  function clic(e: MouseEvent<HTMLDivElement>) {
    const bouton = (e.target as HTMLElement).closest('button')
    const carte = bouton?.closest('.carte')
    if (!bouton || !carte) return
    const enHaut = carte === e.currentTarget.querySelector('.carte')
    if (enHaut && bouton !== carte.querySelector('button')) {
      setTrace({ zone: 'd03', phase: 'fini', debut: performance.now() })
      return
    }
    const zone: Zone = enHaut ? 'lazy' : 'use'
    // Le composant lazy déjà affiché : setAfficher(true) ne change pas la valeur
    const deja = zone === 'lazy' && carte.querySelector('button ~ *')
    setTrace({ zone, phase: deja ? 'deja' : 'clic', debut: performance.now() })
  }

  // Une frappe dans un champ du composant de D03
  function frappe() {
    setTrace({ zone: 'd03', phase: 'fini', debut: performance.now() })
  }

  // On lit dans la carte concernée si le fallback est affiché, puis s'il a laissé la place au contenu
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    if (!trace || trace.zone === 'd03' || trace.phase === 'fini' || trace.phase === 'deja') return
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
  if (trace?.zone === 'd03') {
    reperes = { [l.gros]: 1 }
  } else if (trace?.phase === 'deja') {
    reperes = { [l.afficher]: 1 }
  } else if (trace?.zone === 'lazy') {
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
        <div ref={ref} onClickCapture={clic} onChangeCapture={frappe}>
          <DemoSuspense />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">Cliquez sur « Charger le composant lazy ».</p>
        ) : trace.zone === 'd03' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Ce geste s’exécute dans le composant de D03</strong>, rendu ici par <code>&lt;GrosComposant /&gt;</code> (ligne {l.gros}) : son
                code est dans <code>d03-compteur-liste.tsx</code>. Le module est déjà en mémoire : lazy ne retélécharge rien, le Suspense n’affiche pas
                de fallback.
              </div>
            </li>
          </ol>
        ) : trace.phase === 'deja' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic rappelle setAfficher(true)</strong> (ligne {l.afficher}) : <code>afficher</code> vaut déjà true. Même valeur, React ne
                redessine rien, et le code de GrosComposant n’est pas retéléchargé.
              </div>
            </li>
          </ol>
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
