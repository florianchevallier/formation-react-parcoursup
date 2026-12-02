import { memo, useEffect, useMemo, useRef, useState } from 'react'
import source from '../demos/d36-memo-profiler.tsx?raw'
import { classer } from '../demos/d36-memo-profiler'
import { CodeSource, ligneDe } from './CodeSource'

type Candidat = ReturnType<typeof classer>[number]
type Geste = 'frappe' | 'note' | 'memo'

interface Trace {
  geste: Geste
  memoise: boolean
  appels: number
  ms: number
  classementRedessine: boolean
}

const L = {
  frappe: ligneDe(source, 'onChange={(e) => setCommentaire'),
  note: ligneDe(source, 'onClick={() => setNoteMin'),
  case: ligneDe(source, 'onChange={(e) => setMemoise'),
  choix: ligneDe(source, '{memoise ? <AvecMemo'),
  sans: ligneDe(source, 'const admis = classer(noteMin)'),
  avec: ligneDe(source, 'const admis = useMemo('),
  classement: ligneDe(source, 'const Classement = memo('),
}

// Ce qui s'est passé pendant le dernier geste : rempli pendant le rendu, lu après
const mesure = { appels: 0, ms: 0, classementRedessine: false }

// Le vrai classer, chronométré
function classerMesure(noteMin: number) {
  const debut = performance.now()
  const admis = classer(noteMin)
  mesure.appels += 1
  mesure.ms += performance.now() - debut
  return admis
}

function noterRenduClassement() {
  mesure.classementRedessine = true
}

// Les composants de la démo, recopiés tels quels, avec classerMesure à la place de classer
const Classement = memo(function Classement({ admis }: { admis: Candidat[] }) {
  noterRenduClassement()
  return (
    <p>
      {admis.length} candidats admis. En tête : {admis[0].nom} ({admis[0].note}/20)
    </p>
  )
})

function SansMemo({ noteMin }: { noteMin: number }) {
  const admis = classerMesure(noteMin) // refait à CHAQUE rendu
  return <Classement admis={admis} />
}

function AvecMemo({ noteMin }: { noteMin: number }) {
  const admis = useMemo(() => classerMesure(noteMin), [noteMin]) // refait seulement si noteMin change
  return <Classement admis={admis} />
}

const DemoMesuree = memo(function DemoMesuree({ onTrace }: { onTrace: (t: Trace) => void }) {
  const [commentaire, setCommentaire] = useState('')
  const [noteMin, setNoteMin] = useState(10)
  const [memoise, setMemoise] = useState(false)
  const geste = useRef<Geste | null>(null)

  // Avant chaque geste, on remet la mesure à zéro
  const noter = (g: Geste) => {
    geste.current = g
    Object.assign(mesure, { appels: 0, ms: 0, classementRedessine: false })
  }

  // Après le rendu provoqué par le geste : on transmet ce qui a été compté
  useEffect(() => {
    if (!geste.current) return
    onTrace({ geste: geste.current, memoise, ...mesure })
    geste.current = null
  })

  return (
    <div className="carte">
      <button
        onClick={() => {
          noter('note')
          setNoteMin((n) => n + 1)
        }}
        disabled={noteMin >= 20}
      >
        Note minimale : {noteMin} (+1)
      </button>
      {memoise ? <AvecMemo noteMin={noteMin} /> : <SansMemo noteMin={noteMin} />}
      <label>
        Commentaire du jury (n'entre pas dans le classement){' '}
        <input
          value={commentaire}
          onChange={(e) => {
            noter('frappe')
            setCommentaire(e.target.value)
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={memoise}
          onChange={(e) => {
            noter('memo')
            setMemoise(e.target.checked)
          }}
        />{' '}
        Mémoïser le classement
      </label>
    </div>
  )
})

const ms = (t: Trace) => `${Math.round(t.ms)} ms`

function Etapes({ t }: { t: Trace }) {
  const declencheur = {
    frappe: (
      <>
        <strong>La frappe appelle setCommentaire</strong> (ligne {L.frappe}). DemoMemo se redessine, et avec lui{' '}
        {t.memoise ? 'AvecMemo' : 'SansMemo'} (ligne {L.choix}). noteMin n’a pas changé.
      </>
    ),
    note: (
      <>
        <strong>Le clic appelle setNoteMin</strong> (ligne {L.note}). noteMin change : le classement doit être refait.
      </>
    ),
    memo: (
      <>
        <strong>La case change memoise</strong> (ligne {L.case}). React remplace {t.memoise ? 'SansMemo par AvecMemo' : 'AvecMemo par SansMemo'}{' '}
        (ligne {L.choix}) : le nouveau composant part de zéro.
      </>
    ),
  }[t.geste]

  return (
    <>
      <li>
        <div>{declencheur}</div>
      </li>
      <li>
        <div>
          {t.memoise ? (
            <>
              <strong>useMemo</strong> (ligne {L.avec}){' '}
              {t.appels === 0
                ? ': noteMin n’a pas bougé, React renvoie le tableau gardé. classer n’est pas appelé.'
                : t.geste === 'memo'
                  ? ': AvecMemo vient d’apparaître, rien n’est encore gardé : classer est appelé.'
                  : ': noteMin a changé, le tableau gardé ne vaut plus : classer est appelé.'}
            </>
          ) : (
            <>
              <strong>SansMemo appelle classer</strong> (ligne {L.sans}), à chaque rendu, même quand noteMin ne change pas.
            </>
          )}
          <code className="valeur">
            classer : {t.appels} appel{t.appels > 1 ? 's' : ''}
            {t.appels > 0 && `, ${ms(t)} bloquées`}
          </code>
          {t.appels > 1 && (
            <p>
              <small>
                Pourquoi {t.appels} appels ? En développement, le StrictMode de React appelle deux fois chaque composant (et chaque
                calcul de useMemo) pour repérer les effets de bord : environ 120 ms au lieu de 60. En production, un seul appel.
              </small>
            </p>
          )}
        </div>
      </li>
      <li>
        <div>
          <strong>Classement</strong> (memo, ligne {L.classement}){' '}
          {t.classementRedessine
            ? t.geste === 'frappe'
              ? ': classer a fabriqué un nouveau tableau, memo voit une prop différente et le redessine.'
              : ': il reçoit un nouveau tableau, il se redessine.'
            : ': même tableau qu’avant, memo saute son rendu.'}
          <code className="valeur">Classement redessiné : {t.classementRedessine ? 'oui' : 'non'}</code>
        </div>
      </li>
    </>
  )
}

function reperesDe(t: Trace | null): Record<number, number> {
  if (!t) return {}
  const declencheur = { frappe: L.frappe, note: L.note, memo: L.case }[t.geste]
  return { [declencheur]: 1, [t.memoise ? L.avec : L.sans]: 2, [L.classement]: 3 }
}

export default function VisuMemo() {
  const [trace, setTrace] = useState<Trace | null>(null)

  return (
    <div className="visu">
      <div>
        <DemoMesuree onTrace={setTrace} />

        <h2>Ce qui vient de se passer</h2>
        {trace ? (
          <ol className="etapes" aria-live="polite">
            <Etapes t={trace} />
          </ol>
        ) : (
          <p className="consigne">
            Tapez une lettre dans le commentaire, puis cochez « Mémoïser » et tapez encore. À chaque geste : classer est-il
            refait, et Classement est-il redessiné ?
          </p>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, '// Garde ceux qui ont')} reperes={reperesDe(trace)} />
    </div>
  )
}
