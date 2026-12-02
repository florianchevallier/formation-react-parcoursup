import { useState, type MouseEvent } from 'react'
import source from '../demos/d12-optimiste.tsx?raw'
import DemoOptimiste from '../demos/d12-optimiste'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

interface Trace {
  avant: boolean
  refuser: boolean
  // Vrai dès que le bouton a été vu occupé : la transition a commencé
  occupe?: boolean
  // Connu quand la transition est finie
  fin?: 'confirme' | 'refuse'
}

const libelle = (v: boolean) => (v ? 'En favori' : 'Mettre en favori')

export default function VisuOptimiste() {
  const [trace, setTrace] = useState<Trace | null>(null)

  // Le clic sur le bouton : on note ce qu'il affichait et si la case « Le serveur refuse » est cochée
  function clic(e: MouseEvent<HTMLDivElement>) {
    const bouton = (e.target as HTMLElement).closest('button[aria-pressed]')
    if (!bouton || bouton.getAttribute('aria-busy') === 'true') return
    const refuser = e.currentTarget.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked ?? false
    setTrace({ avant: bouton.getAttribute('aria-pressed') === 'true', refuser })
  }

  // La transition se termine quand le bouton n'est plus « occupé » (aria-busy, lu dans la démo)
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    const bouton = racine.querySelector('button[aria-pressed]')
    if (!trace || trace.fin || !bouton) return
    if (bouton.getAttribute('aria-busy') === 'true') {
      if (!trace.occupe) setTrace({ ...trace, occupe: true })
      return
    }
    if (!trace.occupe) return
    setTrace({ ...trace, fin: racine.querySelector('.erreur') ? 'refuse' : 'confirme' })
  })

  const l = {
    optimiste: ligneDe(source, 'setFavoriOptimiste(!favori)'),
    attente: ligneDe(source, 'await attendre(1000)'),
    vraie: ligneDe(source, 'setFavori(await'),
    refus: ligneDe(source, 'if (refuser) throw'),
    capture: ligneDe(source, 'setErreur((e'),
  }
  const reperes: Record<number, number> = !trace
    ? {}
    : trace.fin === 'refuse'
      ? { [l.optimiste]: 1, [l.attente]: 2, [l.refus]: 3, [l.capture]: 3 }
      : trace.fin === 'confirme'
        ? { [l.optimiste]: 1, [l.attente]: 2, [l.vraie]: 3 }
        : { [l.optimiste]: 1, [l.attente]: 2 }

  // Ce que vaut chaque variable à l'étape en cours
  const voulu = trace ? !trace.avant : false
  const favori = trace?.fin === 'confirme' ? voulu : (trace?.avant ?? false)
  const affiche = !trace || trace.fin ? favori : voulu

  return (
    <div className="visu">
      <div>
        <div ref={ref} onClickCapture={clic}>
          <DemoOptimiste />
        </div>

        {trace && (
          <p>
            <code>favoriAffiche = {String(affiche)}</code> (ce que l’écran montre) · <code>favori = {String(favori)}</code> (la vraie valeur)
          </p>
        )}

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">Cliquez sur le bouton, puis cochez « Le serveur refuse » et recliquez : le code à droite montre les lignes exécutées.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>setFavoriOptimiste({String(voulu)})</strong> (ligne {l.optimiste}) : dès le clic, l’écran affiche « {libelle(voulu)} », sans
                attendre le serveur. La vraie valeur <code>favori</code> n’a pas changé.
              </div>
            </li>
            <li>
              <div>
                <strong>enregistrerFavori attend le serveur</strong> (ligne {l.attente}), 1 seconde. {trace.fin ? '' : 'En cours…'} Tant que la transition
                dure, l’écran garde la valeur optimiste.
              </div>
            </li>
            {trace.fin === 'confirme' && (
              <li>
                <div>
                  <strong>Le serveur accepte : setFavori({String(voulu)})</strong> (ligne {l.vraie}). La vraie valeur rejoint la valeur optimiste, la
                  transition se termine : rien ne bouge à l’écran.
                </div>
              </li>
            )}
            {trace.fin === 'refuse' && (
              <li>
                <div>
                  <strong>Le serveur refuse</strong> (ligne {l.refus}) : l’erreur est attrapée ligne {l.capture}, setFavori n’est jamais appelé. La
                  transition se termine : useOptimistic oublie la valeur optimiste et l’écran revient à <code>favori</code>, « {libelle(favori)} ».
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'async function enregistrerFavori')} reperes={reperes} />
    </div>
  )
}
