import { useReducer, useState } from 'react'
import source from '../demos/d08-reducer.tsx?raw'
import { voeuxReducer } from '../demos/d08-reducer'
import { CodeSource, ligneDe } from './CodeSource'

type Voeux = ReturnType<typeof voeuxReducer>
type Action = Parameters<typeof voeuxReducer>[1]

interface Trace {
  action: Action
  avant: Voeux
  apres: Voeux
}

// Une valeur JS lisible : { type: 'ajouter', nom: 'Vœu 1' }
const montrer = (valeur: unknown) =>
  JSON.stringify(valeur, null, 1)
    .replace(/\n\s*/g, ' ')
    .replace(/"(\w+)":/g, '$1:')
    .replace(/"/g, "'")
    .replace(/\[ /g, '[')
    .replace(/ \]/g, ']')

// Les trois lignes qui s'exécutent pour une action : le geste dans le JSX, la branche du reducer, son return
function reperesDe(type: Action['type']) {
  const geste = ligneDe(source, `dispatch({ type: '${type}'`)
  const branche = ligneDe(source, `case '${type}':`)
  return { geste, branche, retour: branche + 1 }
}

export default function VisuReducer() {
  const [voeux, dispatch] = useReducer(voeuxReducer, [])
  const [trace, setTrace] = useState<Trace | null>(null)

  // Même appel que la démo, plus une trace de ce que le reducer a reçu et renvoyé
  function envoyer(action: Action) {
    setTrace({ action, avant: voeux, apres: voeuxReducer(voeux, action) })
    dispatch(action)
  }

  const lignes = trace && reperesDe(trace.action.type)

  return (
    <div className="visu">
      <div>
        <div className="carte">
          <button onClick={() => envoyer({ type: 'ajouter', nom: `Vœu ${voeux.length + 1}` })}>Ajouter</button>{' '}
          <button onClick={() => envoyer({ type: 'vider' })}>Vider</button>
          <ul>
            {voeux.map((v) => (
              <li key={v.id}>
                <label>
                  <input type="checkbox" checked={v.confirme} onChange={() => envoyer({ type: 'basculer', id: v.id })} /> {v.nom}
                </label>
              </li>
            ))}
          </ul>
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace || !lignes ? (
          <p className="consigne">Cliquez sur un bouton ou cochez un vœu : le code à droite montre les lignes exécutées.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle dispatch</strong> (ligne {lignes.geste}) avec un objet qui décrit ce qui s’est passé :
                <code className="valeur">{montrer(trace.action)}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>React appelle voeuxReducer</strong> avec la liste actuelle et cet objet. Le switch choisit{' '}
                <code>case '{trace.action.type}'</code> (ligne {lignes.branche}).
                <code className="valeur">avant : {montrer(trace.avant)}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Le reducer renvoie une nouvelle liste</strong> (ligne {lignes.retour}). React la range dans le state et redessine.
                <code className="valeur">après : {montrer(trace.apres)}</code>
                <p>
                  <small>{trace.avant === trace.apres ? 'Même liste qu’avant.' : 'L’ancienne liste n’a pas été modifiée : c’est un autre tableau.'}</small>
                </p>
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource
        source={source}
        debut={ligneDe(source, 'type Action')}
        reperes={lignes ? { [lignes.geste]: 1, [lignes.branche]: 2, [lignes.retour]: 3 } : {}}
      />
    </div>
  )
}
