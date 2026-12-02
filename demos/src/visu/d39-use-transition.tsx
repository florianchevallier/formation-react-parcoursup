import { useState, type ChangeEvent, type MouseEvent } from 'react'
import source from '../demos/d39-use-transition.tsx?raw'
import DemoTransition from '../demos/d39-use-transition'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

interface Trace {
  onglet: string
  avec: boolean
  // Heure du clic (timeStamp de l'événement : le moment où vous avez cliqué, même si la page était gelée)
  clic: number
  // Temps passé par le clic à attendre que la page se libère
  attente: number
  premier?: number
  fin?: number
  // Le clic précédent n'avait pas fini de s'afficher
  abandon?: string
}

export default function VisuTransition() {
  const [trace, setTrace] = useState<Trace | null>(null)
  // La case « Avec startTransition » vient d'être cochée (true) ou décochée (false)
  const [caseCochee, setCaseCochee] = useState<boolean | null>(null)

  function bascule(e: ChangeEvent<HTMLDivElement>) {
    setCaseCochee((e.target as unknown as HTMLInputElement).checked)
    setTrace(null)
  }

  function clic(e: MouseEvent<HTMLDivElement>) {
    const bouton = (e.target as HTMLElement).closest('nav button')
    if (!bouton) return
    setCaseCochee(null)
    const avec = e.currentTarget.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked ?? false
    const maintenant = performance.now()
    setTrace({
      onglet: bouton.textContent ?? '',
      avec,
      clic: e.nativeEvent.timeStamp,
      attente: Math.round(maintenant - e.nativeEvent.timeStamp),
      abandon: trace && trace.fin === undefined ? trace.onglet : undefined,
    })
  }

  // Premier changement à l'écran, puis l'onglet affiché (son bouton devient désactivé)
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    if (!trace || trace.fin !== undefined) return
    const ms = Math.round(performance.now() - trace.clic)
    const affiche = [...racine.querySelectorAll('nav button')].some((b) => b.textContent === trace.onglet && (b as HTMLButtonElement).disabled)
    // Ne rien redessiner si rien n'a changé : un rendu urgent de la page interromprait la transition de la démo
    if (trace.premier !== undefined && !affiche) return
    setTrace({ ...trace, premier: trace.premier ?? ms, fin: affiche ? ms : undefined })
  })

  const l = {
    caseTransition: ligneDe(source, 'setAvecTransition(e.target.checked)'),
    bouton: ligneDe(source, 'onClick={() => choisir(o)}'),
    choisir: ligneDe(source, 'const choisir'),
    hook: ligneDe(source, 'const [enCours, demarrer]'),
    indicateur: ligneDe(source, '{enCours &&'),
    lignes: ligneDe(source, 'Array.from({ length: 300 }'),
    occuper: ligneDe(source, 'occuper(1)'),
  }
  const lent = trace?.onglet === 'lent'
  let reperes: Record<number, number> = {}
  if (caseCochee !== null) reperes = { [l.caseTransition]: 1, [l.choisir]: 2 }
  if (trace) {
    reperes = { [l.bouton]: 1, [l.choisir]: 1 }
    if (trace.avec) reperes = { ...reperes, [l.hook]: 2, [l.indicateur]: 2 }
    if (lent) reperes = { ...reperes, [l.lignes]: trace.avec ? 3 : 2, [l.occuper]: trace.avec ? 3 : 2 }
  }

  return (
    <div className="visu">
      <div>
        <div ref={ref} onClickCapture={clic} onChangeCapture={bascule}>
          <DemoTransition />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {caseCochee !== null ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>setAvecTransition({String(caseCochee)})</strong> (ligne {l.caseTransition}) : <code>avecTransition</code> passe de{' '}
                {String(!caseCochee)} à {String(caseCochee)}. React redessine la case, l’onglet ne change pas.
              </div>
            </li>
            <li>
              <div>
                <strong>Au prochain clic sur un onglet</strong>, choisir (ligne {l.choisir}){' '}
                {caseCochee ? (
                  <>
                    passera par <code>demarrer</code> : setOnglet deviendra une transition.
                  </>
                ) : (
                  <>
                    appellera <code>setOnglet</code> directement : une mise à jour urgente.
                  </>
                )}
              </div>
            </li>
          </ol>
        ) : !trace ? (
          <p className="consigne">Cliquez « lent » puis tout de suite « contact ».</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle choisir('{trace.onglet}')</strong> (ligne {l.bouton}, puis ligne {l.choisir}).{' '}
                {trace.avec ? (
                  <>
                    La case est cochée : <code>setOnglet</code> passe par <code>demarrer</code>, c’est une transition, une mise à jour que React peut
                    interrompre.
                  </>
                ) : (
                  <>
                    La case n’est pas cochée : <code>setOnglet</code> est une mise à jour urgente, que React rend d’un bloc.
                  </>
                )}
                {trace.attente > 50 && (
                  <p>
                    <small>Votre clic a attendu {trace.attente} ms : la page était gelée par le rendu précédent.</small>
                  </p>
                )}
                {trace.abandon && trace.avec && (
                  <p>
                    <small>L’onglet « {trace.abandon} » n’avait pas fini de s’afficher : React abandonne ce rendu et passe au nouveau.</small>
                  </p>
                )}
              </div>
            </li>
            {trace.avec && (
              <li>
                <div>
                  <strong>enCours passe à true</strong> (ligne {l.hook}) : « chargement de l’onglet… » s’affiche (ligne {l.indicateur})
                  {trace.premier !== undefined ? `, ${trace.premier} ms après le clic` : ''}. L’ancien onglet reste visible et la page répond.
                </div>
              </li>
            )}
            {lent && (
              <li>
                <div>
                  <strong>React rend OngletLent</strong> : 300 lignes (ligne {l.lignes}) qui occupent chacune le processeur 1 ms (ligne {l.occuper}).{' '}
                  {trace.avec
                    ? 'Il travaille en arrière-plan, par petits morceaux, et rend la main au navigateur entre deux : un autre clic passe.'
                    : 'Pendant ce rendu, la page ne répond plus : un autre clic attend la fin.'}
                </div>
              </li>
            )}
            {trace.fin !== undefined && (
              <li>
                <div>
                  <strong>L’onglet « {trace.onglet} » s’affiche</strong>, {trace.fin} ms après le clic
                  {!trace.avec && lent ? ' : pendant tout ce temps, l’écran était figé.' : '.'}
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'const OngletLent')} reperes={reperes} />
    </div>
  )
}
