import { memo, useCallback, useEffect, useState } from 'react'
import type { Formation } from '../../../mock-api/data'
import source from '../demos/d09-hook-personnalise.tsx?raw'
import { CodeSource, ligneDe } from './CodeSource'

const L = {
  appel: ligneDe(source, 'const maintenant = useHeure()'),
  state: ligneDe(source, 'const [maintenant, setMaintenant]'),
  intervalle: ligneDe(source, 'const id = setInterval'),
  nettoyage: ligneDe(source, 'return () => clearInterval(id)'),
  affiche: ligneDe(source, "maintenant.toLocaleTimeString('fr-FR')"),
  chargement: ligneDe(source, '{chargement && <p>'),
  liste: ligneDe(source, 'formations.map((f)'),
  select: ligneDe(source, 'onChange={(e) => setMode'),
  aJour: ligneDe(source, 'const aJour ='),
  fetch: ligneDe(source, 'fetch(\'/kinto'),
  reponse: ligneDe(source, 'setResultat({ mode, formations'),
  erreur: ligneDe(source, 'if (!controleur.signal.aborted)'),
  abort: ligneDe(source, 'return () => controleur.abort()'),
}

// ─── 1. useHeure : chaque appel a son state et son intervalle ───

type Signal = { intervalle: number } | 'tic'
type Signaler = (nom: string, signal: Signal) => void

// useHeure et Horloge de la démo, recopiés tels quels, plus un signal à chaque intervalle créé et à chaque tic
function useHeure(nom: string, signaler: Signaler) {
  const [maintenant, setMaintenant] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => {
      setMaintenant(new Date())
      signaler(nom, 'tic')
    }, 1000)
    signaler(nom, { intervalle: Number(id) }) // Number() : sous Node (tests), setInterval renvoie un objet
    return () => clearInterval(id)
  }, [nom, signaler])
  return maintenant
}

const Horloge = memo(function Horloge({ nom, signaler }: { nom: string; signaler: Signaler }) {
  const maintenant = useHeure(nom, signaler)
  return (
    <p>
      {nom} : {maintenant.toLocaleTimeString('fr-FR')}
    </p>
  )
})

interface Info {
  intervalle: number
  tics: number
}

function ZoneHorloges() {
  const [infos, setInfos] = useState<Record<string, Info>>({})
  const [bMontee, setBMontee] = useState(true)
  const [geste, setGeste] = useState<{ type: 'demontee' | 'remontee'; intervalle?: number } | null>(null)

  const signaler = useCallback<Signaler>((nom, signal) => {
    setInfos((avant) => ({
      ...avant,
      [nom]: signal === 'tic' ? { ...avant[nom], tics: avant[nom].tics + 1 } : { intervalle: signal.intervalle, tics: 0 },
    }))
  }, [])

  const basculerB = () => {
    if (bMontee) {
      setGeste({ type: 'demontee', intervalle: infos['Horloge B']?.intervalle })
      setInfos(({ 'Horloge B': _b, ...reste }) => reste) // eslint-disable-line @typescript-eslint/no-unused-vars -- on retire B
    } else {
      setGeste({ type: 'remontee' })
    }
    setBMontee(!bMontee)
  }

  const decrire = (nom: string) =>
    infos[nom] ? `${nom} : intervalle n° ${infos[nom].intervalle}, ${infos[nom].tics} tic(s)` : `${nom} : démontée`

  return (
    <div className="visu">
      <div>
        <div className="carte">
          <Horloge nom="Horloge A" signaler={signaler} />
          {bMontee && <Horloge nom="Horloge B" signaler={signaler} />}
          <button onClick={basculerB}>{bMontee ? 'Démonter l’horloge B' : 'Remonter l’horloge B'}</button>
        </div>
        <h2>Ce qui se passe</h2>
        <ol className="etapes" aria-live="polite">
          <li>
            <div>
              <strong>Chaque Horloge appelle useHeure()</strong> (ligne {L.appel}). Chaque appel a son propre state maintenant (ligne{' '}
              {L.state}).
            </div>
          </li>
          <li>
            <div>
              <strong>Chaque appel lance son propre effet, donc son propre intervalle</strong> (ligne {L.intervalle}). Deux
              horloges : deux intervalles. À chaque tic, setMaintenant range une nouvelle Date et React redessine cette horloge seule
              (ligne {L.affiche}).
              <code className="valeur">
                {decrire('Horloge A')}
                {'\n'}
                {decrire('Horloge B')}
              </code>
            </div>
          </li>
          <li>
            <div>
              {geste?.type === 'demontee' ? (
                <>
                  <strong>B démontée : React appelle son nettoyage</strong> (ligne {L.nettoyage}), clearInterval(n°{' '}
                  {geste.intervalle}). A continue de compter : rien n’était partagé.
                </>
              ) : geste?.type === 'remontee' ? (
                <>
                  <strong>B remontée : nouvel appel de useHeure</strong> (ligne {L.appel}), donc nouveau state et nouvel intervalle
                  (ligne {L.intervalle}). Ses tics repartent de 0 ; ceux de A continuent.
                </>
              ) : (
                <>
                  <strong>Même seconde affichée ?</strong> Les deux lisent la même horloge de l’ordinateur, chacune de son côté. Un
                  hook partage une logique, pas un state : démontez B pour le voir.
                </>
              )}
            </div>
          </li>
        </ol>
      </div>
      <CodeSource
        source={source}
        debut={ligneDe(source, '// Un hook personnalisé =')}
        fin={ligneDe(source, '// 2. La même recette') - 2}
        reperes={{
          [L.appel]: 1,
          [L.state]: 1,
          [L.intervalle]: 2,
          [L.affiche]: 2,
          ...(geste?.type === 'demontee' ? { [L.nettoyage]: 3 } : geste?.type === 'remontee' ? { [L.appel]: 3, [L.intervalle]: 3 } : {}),
        }}
      />
    </div>
  )
}

// ─── 2. useFormations : un changement de mode, pas à pas ───

type Evenement =
  | { type: 'choix'; mode: string }
  | { type: 'annule'; mode: string; dejaFinie: boolean }
  | { type: 'fetch'; mode: string }
  | { type: 'reponse'; mode: string; nombre: number }
  | { type: 'erreur'; mode: string; message: string }
  | { type: 'ignoree'; mode: string }

// useFormations de la démo, recopié tel quel, plus un événement noté à chaque étape
function useFormations(mode: string, noter: (e: Evenement) => void) {
  const [resultat, setResultat] = useState<{ mode: string; formations?: Formation[]; erreur?: string }>()

  useEffect(() => {
    const controleur = new AbortController() // annule la requête si le mode change avant la réponse
    let finie = false
    noter({ type: 'fetch', mode })
    fetch('/kinto/v1/buckets/catalogue/collections/formations/records', { signal: controleur.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(({ data }: { data: Formation[] }) => {
        finie = true
        const formations = data.filter((f) => mode === 'tous' || f.mode === mode)
        noter({ type: 'reponse', mode, nombre: formations.length })
        setResultat({ mode, formations })
      })
      .catch((e: Error) => {
        finie = true
        if (controleur.signal.aborted) return noter({ type: 'ignoree', mode })
        noter({ type: 'erreur', mode, message: e.message })
        setResultat({ mode, erreur: e.message })
      })
    return () => {
      noter({ type: 'annule', mode, dejaFinie: finie })
      controleur.abort()
    }
  }, [mode, noter])

  // Résultat d'un autre mode = périmé : on est « en chargement » (dérivé, sans setState dans l'effet)
  const aJour = resultat?.mode === mode ? resultat : undefined
  return { chargement: !aJour, formations: aJour?.formations ?? [], erreur: aJour?.erreur }
}

function texteDe(e: Evenement) {
  switch (e.type) {
    case 'choix':
      return {
        ligne: L.select,
        texte: (
          <>
            <strong>Vous choisissez « {e.mode} » : setMode</strong> (ligne {L.select}). Au rendu, le résultat gardé est celui d’un
            autre mode : aJour vaut undefined (ligne {L.aJour}), chargement vaut true et le composant rend « Chargement… » (ligne{' '}
            {L.chargement}).
          </>
        ),
      }
    case 'annule':
      return {
        ligne: L.abort,
        texte: (
          <>
            <strong>React nettoie l’effet du mode « {e.mode} »</strong> : controleur.abort() (ligne {L.abort}).{' '}
            {e.dejaFinie ? 'Sa requête était déjà finie : rien à annuler.' : 'Sa requête n’était pas finie : elle est annulée.'}
          </>
        ),
      }
    case 'fetch':
      return {
        ligne: L.fetch,
        texte: (
          <>
            <strong>Le nouvel effet lance fetch</strong> pour le mode « {e.mode} » (ligne {L.fetch}).
          </>
        ),
      }
    case 'reponse':
      return {
        ligne: L.reponse,
        texte: (
          <>
            <strong>La réponse arrive : setResultat</strong> (ligne {L.reponse}) avec {e.nombre} formation(s). Nouveau rendu : aJour
            n’est plus vide, formations.map rend la liste (ligne {L.liste}).
          </>
        ),
      }
    case 'erreur':
      return {
        ligne: L.erreur,
        texte: (
          <>
            <strong>La requête échoue : setResultat avec l’erreur</strong> (ligne {L.erreur}) : {e.message}
          </>
        ),
      }
    case 'ignoree':
      return {
        ligne: L.erreur,
        texte: (
          <>
            <strong>La requête annulée du mode « {e.mode} » échoue</strong>, mais signal.aborted est vrai (ligne {L.erreur}) : rien
            n’est écrit dans le state.
          </>
        ),
      }
  }
}

function ZoneFormations() {
  const [journal, setJournal] = useState<Evenement[]>([])
  const noter = useCallback((e: Evenement) => setJournal((j) => (e.type === 'choix' ? [e] : [...j, e])), [])
  const [mode, setMode] = useState('tous')
  const { chargement, formations, erreur } = useFormations(mode, noter)

  // Les événements du montage (avant tout choix) ne sont pas racontés
  const etapes = journal[0]?.type === 'choix' ? journal.map(texteDe) : []

  return (
    <div className="visu">
      <div>
        <div className="carte">
          <select
            aria-label="Mode"
            value={mode}
            onChange={(e) => {
              noter({ type: 'choix', mode: e.target.value })
              setMode(e.target.value)
            }}
          >
            <option value="tous">Tous</option>
            <option value="initiale">Initiale</option>
            <option value="apprentissage">Apprentissage</option>
          </select>
          {chargement && <p>Chargement…</p>}
          {erreur && <p className="erreur">{erreur}</p>}
          <ul>
            {formations.map((f) => (
              <li key={f.id}>{f.intitule}</li>
            ))}
          </ul>
        </div>
        <h2>Ce qui vient de se passer</h2>
        {etapes.length === 0 ? (
          <p className="consigne">Changez le mode.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {etapes.map((e, i) => (
              <li key={i}>
                <div>{e.texte}</div>
              </li>
            ))}
          </ol>
        )}
      </div>
      <CodeSource
        source={source}
        debut={ligneDe(source, '// 2. La même recette')}
        reperes={Object.fromEntries(etapes.map((e, i) => [e.ligne, i + 1]))}
      />
    </div>
  )
}

export default function VisuHook() {
  return (
    <>
      <h2>1. useHeure : deux appels, deux states</h2>
      <ZoneHorloges />
      <h2>2. useFormations : la même recette pour un chargement</h2>
      <ZoneFormations />
    </>
  )
}
