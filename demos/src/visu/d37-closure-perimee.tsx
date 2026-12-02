import { useEffect, useState } from 'react'
import source from '../demos/d37-closure-perimee.tsx?raw'
import { CodeSource, ligneDe } from './CodeSource'

const L = {
  bloque: ligneDe(source, 'setValeur(valeur + 1)'),
  deps: ligneDe(source, '}, [])'),
  corrige: ligneDe(source, 'setValeur((v) => v + 1)'),
  timeout: ligneDe(source, 'const montrerPlusTard'),
  champ: ligneDe(source, 'onChange={(e) => setMessage'),
  finCompteurs: ligneDe(source, 'export default function'),
}

// Les deux compteurs de la démo, recopiés tels quels. onTic / onValeur racontent à la page ce qu'ils voient.
function CompteurBloque({ onTic }: { onTic: (vue: number) => void }) {
  const [valeur, setValeur] = useState(0)
  useEffect(() => {
    // Piège : la fonction a capturé `valeur` du PREMIER rendu (0) : 0 + 1, pour toujours
    const id = setInterval(() => {
      onTic(valeur) // la valeur que CETTE fonction voit
      setValeur(valeur + 1)
    }, 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bug volontaire, comme dans la démo
  }, [])
  return <p>Bloqué : {valeur}</p>
}

function CompteurCorrige({ onValeur }: { onValeur: (valeur: number) => void }) {
  const [valeur, setValeur] = useState(0)
  useEffect(() => {
    // Correction : la forme fonctionnelle part toujours de la dernière valeur
    const id = setInterval(() => setValeur((v) => v + 1), 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => onValeur(valeur), [valeur, onValeur])
  return <p>Corrigé : {valeur}</p>
}

function ZoneCompteurs() {
  const [vueBloque, setVueBloque] = useState<number | null>(null)
  const [corrige, setCorrige] = useState(0)

  return (
    <div className="visu">
      <div>
        <div className="carte">
          <CompteurBloque onTic={setVueBloque} />
          <CompteurCorrige onValeur={setCorrige} />
        </div>
        <h2>Ce qui se passe chaque seconde</h2>
        {vueBloque === null ? (
          <p className="consigne">Attendez une seconde.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Bloqué : la fonction de l’intervalle est née au premier rendu</strong> (ligne {L.bloque}). Elle voit
                toujours la valeur de ce rendu-là, et écrit donc toujours la même chose.
                <code className="valeur">
                  vue par la fonction : valeur = {vueBloque} → setValeur({vueBloque} + 1)
                </code>
              </div>
            </li>
            <li>
              <div>
                <strong>Pourquoi elle n’est jamais remplacée :</strong> l’effet a un tableau vide (ligne {L.deps}), il ne tourne
                qu’une fois. Les rendus suivants ont leur propre valeur, mais l’intervalle garde la vieille fonction.
              </div>
            </li>
            <li>
              <div>
                <strong>Corrigé : la fonction ne lit pas valeur</strong> (ligne {L.corrige}). Elle donne à React une fonction, et
                React lui passe la dernière valeur, v.
                <code className="valeur">
                  {corrige === 0 ? 'en attente du premier tic' : `React passe v = ${corrige - 1} → renvoie ${corrige}`}
                </code>
              </div>
            </li>
          </ol>
        )}
      </div>
      <CodeSource
        source={source}
        debut={ligneDe(source, 'function CompteurBloque')}
        fin={L.finCompteurs - 2}
        reperes={vueBloque === null ? {} : { [L.bloque]: 1, [L.deps]: 2, [L.corrige]: 3 }}
      />
    </div>
  )
}

function ZoneMessage() {
  const [message, setMessage] = useState('bonjour')
  const [auClic, setAuClic] = useState<string | null>(null)
  const [affiche, setAffiche] = useState<string | null>(null)
  const [aTape, setATape] = useState(false)
  // Comme la démo, mais le texte s'affiche dans la page au lieu d'une alerte : même closure, même message
  const montrerPlusTard = () => setTimeout(() => setAffiche(`Message au moment du clic : ${message}`), 3000)

  return (
    <div className="visu">
      <div>
        <div className="carte">
          <label>
            Message{' '}
            <input
              value={message}
              onChange={(e) => {
                setATape(true)
                setMessage(e.target.value)
              }}
            />
          </label>
          <button
            onClick={() => {
              setAuClic(message)
              setAffiche(null)
              montrerPlusTard()
            }}
          >
            Afficher dans 3 s (puis modifiez le champ)
          </button>
        </div>
        <h2>Ce qui vient de se passer</h2>
        {auClic === null && !aTape ? (
          <p className="consigne">Cliquez sur le bouton, puis modifiez le message avant 3 secondes.</p>
        ) : auClic === null ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>La frappe appelle setMessage</strong> (ligne {L.champ}) : React range le texte dans le state et rappelle
                DemoClosure.
                <code className="valeur">message : '{message}'</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Ce rendu crée sa propre fonction montrerPlusTard</strong> (ligne {L.timeout}), qui voit ce message-là.
                Aucun setTimeout ne tourne : rien d’autre ne s’exécute.
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic crée une fonction</strong> pour le setTimeout (ligne {L.timeout}). Elle garde le message de ce
                rendu-là.
                <code className="valeur">message vu par la fonction : '{auClic}'</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Chaque frappe donne un nouveau rendu</strong> (ligne {L.champ}), avec son propre message. La fonction du
                clic, elle, n’est pas touchée.
                <code className="valeur">message actuel : '{message}'</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Au bout de 3 s, la fonction s’exécute</strong> avec sa valeur à elle, pas la valeur actuelle. (La démo
                d’origine l’affiche dans une alerte.)
                <code className="valeur">{affiche ?? 'en attente…'}</code>
              </div>
            </li>
          </ol>
        )}
      </div>
      <CodeSource
        source={source}
        debut={ligneDe(source, 'export default function')}
        reperes={
          auClic !== null ? { [L.timeout]: affiche ? 3 : 1, [L.champ]: 2 } : aTape ? { [L.champ]: 1, [L.timeout]: 2 } : {}
        }
      />
    </div>
  )
}

export default function VisuClosure() {
  return (
    <>
      <h2>1. Un timer qui capture une valeur</h2>
      <ZoneCompteurs />
      <h2>2. Une fonction appelée plus tard</h2>
      <ZoneMessage />
    </>
  )
}
