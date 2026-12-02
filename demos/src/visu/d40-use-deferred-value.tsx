import { useState, type ChangeEvent } from 'react'
import source from '../demos/d40-use-deferred-value.tsx?raw'
import DemoDeferred from '../demos/d40-use-deferred-value'
import { CodeSource, ligneDe } from './CodeSource'
import { montrer, useObserverDom } from './observer-dom'

interface Trace {
  saisie: string
  avec: boolean
  // timeStamp de la frappe : le moment où la touche a été pressée, même si la page était occupée
  frappe: number
  // Premier changement à l'écran, puis liste recalculée pour cette saisie
  premier?: number
  fin?: number
}

// La valeur que la liste a reçue, lue dans son texte : « 400 villes trouvées pour « tou » »
const valeurDeLaListe = (racine: HTMLElement) => racine.querySelector('p')?.textContent?.match(/pour « (.*) »$/)?.[1]

export default function VisuDeferred() {
  const [trace, setTrace] = useState<Trace | null>(null)
  const [liste, setListe] = useState('')
  // La case « Avec useDeferredValue » vient d'être cochée (true) ou décochée (false)
  const [caseCochee, setCaseCochee] = useState<boolean | null>(null)

  function frappe(e: ChangeEvent<HTMLDivElement>) {
    const champ = e.target as unknown as HTMLInputElement
    setCaseCochee(champ.type === 'checkbox' ? champ.checked : null)
    if (champ.type === 'checkbox') return
    const avec = e.currentTarget.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked ?? false
    setTrace({ saisie: champ.value, avec, frappe: e.nativeEvent.timeStamp })
  }

  const ref = useObserverDom<HTMLDivElement>((racine) => {
    const valeur = valeurDeLaListe(racine) ?? ''
    if (valeur !== liste) setListe(valeur)
    if (!trace || trace.fin !== undefined) return
    const ms = Math.round(performance.now() - trace.frappe)
    // Ne rien redessiner si rien n'a changé : un rendu urgent de la page interromprait le rendu différé de la démo
    if (trace.premier !== undefined && valeur !== trace.saisie) return
    setTrace({ ...trace, premier: trace.premier ?? ms, fin: valeur === trace.saisie ? ms : undefined })
  })

  const l = {
    caseDiff: ligneDe(source, 'setDifferer(e.target.checked)'),
    recherche: ligneDe(source, 'const [recherche, setRecherche]'),
    differee: ligneDe(source, 'const differee = useDeferredValue'),
    utilisee: ligneDe(source, 'const utilisee'),
    saisie: ligneDe(source, 'setRecherche(e.target.value)'),
    gris: ligneDe(source, 'opacity: utilisee'),
    calcul: ligneDe(source, 'occuper(120)'),
  }
  let reperes: Record<number, number> = {}
  if (caseCochee !== null) {
    reperes = { [l.caseDiff]: 1, [l.utilisee]: 2 }
  } else if (trace) {
    reperes = trace.avec
      ? { [l.saisie]: 1, [l.differee]: 1, [l.gris]: 1, [l.calcul]: 2, ...(trace.fin !== undefined ? { [l.utilisee]: 3 } : {}) }
      : { [l.saisie]: 1, [l.utilisee]: 1, [l.calcul]: 2 }
  }
  const enRetard = trace !== null && liste !== trace.saisie

  return (
    <div className="visu">
      <div>
        <div ref={ref} onChangeCapture={frappe}>
          <DemoDeferred />
        </div>

        <p>
          <code>recherche = {montrer(trace?.saisie ?? '')}</code> (le champ, à chaque frappe) · <code>liste = {montrer(liste)}</code> (la valeur
          reçue par Resultats) {enRetard && <strong>en retard</strong>}
        </p>

        <h2>Ce qui vient de se passer</h2>
        {caseCochee !== null ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>setDifferer({String(caseCochee)})</strong> (ligne {l.caseDiff}) : <code>differer</code> passe de {String(!caseCochee)} à{' '}
                {String(caseCochee)}, React redessine le composant.
              </div>
            </li>
            <li>
              <div>
                <strong>
                  <code>utilisee</code> prend maintenant {caseCochee ? 'differee' : 'recherche'}
                </strong>{' '}
                (ligne {l.utilisee}).{' '}
                {caseCochee
                  ? 'Les prochaines frappes mettront à jour le champ d’abord, la liste ensuite.'
                  : 'Chaque frappe attendra de nouveau le calcul de la liste.'}
              </div>
            </li>
          </ol>
        ) : !trace ? (
          <p className="consigne">Tapez « toulouse » vite.</p>
        ) : trace.avec ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>La frappe appelle setRecherche</strong> (ligne {l.saisie}). React fait d’abord un rendu rapide où useDeferredValue renvoie encore
                l’ancienne valeur (ligne {l.differee}) : Resultats (mémoïsé, il ne se redessine que si sa prop change) ne recalcule rien. Le champ est à
                jour, la liste est grisée (ligne {l.gris}){trace.premier !== undefined ? `, ${trace.premier} ms après la frappe` : ''}.
              </div>
            </li>
            <li>
              <div>
                <strong>Juste après, React refait un rendu en arrière-plan</strong> avec la nouvelle valeur : Resultats filtre les 2000 villes en 120 ms
                (ligne {l.calcul}). Si une autre lettre arrive avant la fin, ce rendu est abandonné et React repart de la dernière saisie.
              </div>
            </li>
            {trace.fin !== undefined && (
              <li>
                <div>
                  <strong>La liste rattrape le champ</strong>, {trace.fin} ms après la frappe : <code>utilisee</code> vaut de nouveau{' '}
                  <code>recherche</code> (ligne {l.utilisee}), la liste n’est plus grisée.
                </div>
              </li>
            )}
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>La frappe appelle setRecherche</strong> (ligne {l.saisie}). La case n’est pas cochée : <code>utilisee</code> vaut{' '}
                <code>recherche</code> (ligne {l.utilisee}), la liste reçoit tout de suite la nouvelle valeur.
              </div>
            </li>
            <li>
              <div>
                <strong>Un seul rendu, d’un bloc</strong> : Resultats filtre les villes pendant 120 ms (ligne {l.calcul}) avant que le navigateur puisse
                afficher la lettre. Chaque frappe attend ce calcul.
              </div>
            </li>
            {trace.fin !== undefined && (
              <li>
                <div>
                  <strong>Champ et liste s’affichent ensemble</strong>, {trace.fin} ms après la frappe.
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'const Resultats')} reperes={reperes} />
    </div>
  )
}
