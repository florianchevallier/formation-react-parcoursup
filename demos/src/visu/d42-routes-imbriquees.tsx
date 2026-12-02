import { useEffect, useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from 'react'
import source from '../demos/d42-routes-imbriquees.tsx?raw'
import DemoRoutesImbriquees, { router } from '../demos/d42-routes-imbriquees'
import { CodeSource, ligneDe } from './CodeSource'

// La page lit l'état du vrai routeur de la démo (URL, routes retenues) et note le geste qui l'a changé
const abonner = (rappel: () => void) => router.subscribe(rappel)
const lireEtat = () => router.state
const url = (l: { pathname: string; search: string }) => l.pathname + l.search

const L = {
  navAccueil: ligneDe(source, '<NavLink to="/" end>'),
  navCatalogue: ligneDe(source, '<NavLink to="/catalogue">'),
  lienFiche: ligneDe(source, '<Link to={{ pathname: f.id'),
  outlet1: ligneDe(source, '<Outlet /> {/* niveau 1'),
  outlet2: ligneDe(source, '<Outlet /> {/* niveau 2'),
  useSearchParams: ligneDe(source, '= useSearchParams()'),
  ville: ligneDe(source, "params.get('ville')"),
  filtre: ligneDe(source, 'formations.filter'),
  setParams: ligneDe(source, 'setParams(e.target.value'),
  fermer: ligneDe(source, "pathname: '..'"),
  replace: ligneDe(source, 'replace: true'),
}

// Identifiants donnés par createRoutesFromElements, dans l'ordre du JSX : 0 = racine, 0-1 = catalogue, 0-1-1 = :id…
const ROUTES: Record<string, { nom: string; ligne: number }> = {
  '0': { nom: '<Racine />', ligne: ligneDe(source, '<Route path="/"') },
  '0-0': { nom: '<p>Accueil</p> (index)', ligne: ligneDe(source, '<Route index element={<p>Accueil') },
  '0-1': { nom: '<Catalogue />', ligne: ligneDe(source, 'path="catalogue"') },
  '0-1-0': { nom: '<p>Choisissez…</p> (index)', ligne: ligneDe(source, '<Route index element={<p>Choisissez') },
  '0-1-1': { nom: '<Fiche />', ligne: ligneDe(source, 'path=":id"') },
}
const OUTLETS = [0, L.outlet1, L.outlet2]

type Geste = 'nav' | 'fiche' | 'filtre' | 'fermer' | 'replace'
interface Historique {
  pile: string[]
  remplacee?: string
}

function lireGeste(e: SyntheticEvent): Geste | undefined {
  const cible = e.target as Element
  if (cible.closest('select')) return 'filtre'
  const element = cible.closest('a, button')
  if (!element) return undefined
  if (element.tagName === 'A') return element.closest('nav') ? 'nav' : 'fiche'
  if (element.textContent === 'Fermer') return 'fermer'
  if (element.textContent === 'Accueil sans historique') return 'replace'
}

export default function VisuRoutesImbriquees() {
  const etat = useSyncExternalStore(abonner, lireEtat)
  const [geste, setGeste] = useState<{ type: Geste; lien: string }>()
  const [historique, setHistorique] = useState<Historique>(() => ({ pile: [url(router.state.location)] }))

  // L'historique d'un createMemoryRouter n'est pas visible : on le reconstitue (PUSH ajoute, REPLACE remplace)
  useEffect(() => {
    let cle = router.state.location.key
    return router.subscribe((s) => {
      if (s.location.key === cle) return
      cle = s.location.key
      setHistorique(({ pile }) =>
          s.historyAction === 'REPLACE'
            ? { pile: [...pile.slice(0, -1), url(s.location)], remplacee: pile.at(-1) }
          : { pile: [...pile, url(s.location)] },
      )
    })
  }, [])

  const noter = (e: SyntheticEvent) => {
    const type = lireGeste(e)
    if (type) setGeste({ type, lien: (e.target as Element).closest('a, button, select')?.textContent ?? '' })
  }

  const niveaux = etat.matches.map((m, i) => ({ ...ROUTES[m.route.id], niveau: i, outlet: OUTLETS[i], id: m.route.path === ':id' ? m.params.id : undefined }))
  const urlActuelle = url(etat.location)

  let reperes: Record<number, number> = {}
  let titre = ''
  let etapes: ReactNode = null

  if (geste?.type === 'filtre') {
    titre = 'Un état rangé dans l’URL'
    reperes = { [L.setParams]: 1, [L.useSearchParams]: 2, [L.ville]: 2, [L.filtre]: 2, [L.lienFiche]: 3 }
    etapes = (
      <>
        <li>
          <div>
            <strong>Le select appelle setParams</strong> (ligne {L.setParams}). L’URL devient :<code className="valeur">{urlActuelle}</code>
            Le chemin ne change pas : seule la partie après <code>?</code> (les paramètres de recherche) change.
          </div>
        </li>
        <li>
          <div>
            <strong>Catalogue se redessine et relit la ville dans l’URL</strong> (lignes {L.useSearchParams} et {L.ville}).{' '}
            <code>useSearchParams</code> marche comme <code>useState</code>, mais la valeur vit dans l’URL. La liste filtrée est recalculée
            (ligne {L.filtre}) : aucun state en plus.
          </div>
        </li>
        <li>
          <div>
            <strong>Chaque lien de la liste recopie ?ville=</strong> (ligne {L.lienFiche}) : ouvrir une fiche garde le filtre.
          </div>
        </li>
      </>
    )
  } else if (geste?.type === 'replace') {
    titre = 'Naviguer sans laisser de trace : replace'
    reperes = { [L.replace]: 1 }
    etapes = (
      <>
        <li>
          <div>
            <strong>Le bouton appelle navigate('/', {'{'} replace: true {'}'})</strong> (ligne {L.replace}).
          </div>
        </li>
        <li>
          <div>
            <strong>La nouvelle URL remplace la dernière entrée de l’historique</strong> au lieu de s’ajouter : {historique.remplacee ? (
              <code>{historique.remplacee}</code>
            ) : (
              'la fiche'
            )}{' '}
            disparaît de la pile.
          </div>
        </li>
        <li>
          <div>
            <strong>« Précédent » ne ramènerait pas sur la fiche.</strong> Utile après un enregistrement ou une connexion, pour ne pas revenir
            sur le formulaire.
          </div>
        </li>
      </>
    )
  } else if (geste) {
    titre = 'Des routes imbriquées'
    const ligneGeste = { nav: geste.lien === 'Accueil' ? L.navAccueil : L.navCatalogue, fiche: L.lienFiche, fermer: L.fermer }[geste.type]
    reperes = { [ligneGeste]: 1 }
    for (const n of niveaux) {
      reperes[n.ligne] = 2
      if (n.outlet) reperes[n.outlet] = 3
    }
    etapes = (
      <>
        <li>
          <div>
            {geste.type === 'fermer' ? (
              <>
                <strong>Fermer appelle navigate avec pathname: '..'</strong> (ligne {L.fermer}) : remonter d’un niveau de route. La partie{' '}
                <code>?ville=</code> est recopiée.
              </>
            ) : (
              <>
                <strong>Le clic sur « {geste.lien} »</strong> (ligne {ligneGeste}) change l’URL.
              </>
            )}
            <code className="valeur">{urlActuelle}</code>
          </div>
        </li>
        <li>
          <div>
            <strong>Le routeur garde une route par niveau</strong>, de l’extérieur vers l’intérieur :
            <code className="valeur">
              {niveaux
                .map((n) => `${'  '.repeat(n.niveau)}niveau ${n.niveau} : ${n.nom}${n.id ? `, id = ${n.id}` : ''} (ligne ${n.ligne})`)
                .join('\n')}
            </code>
          </div>
        </li>
        <li>
          <div>
            <strong>Chaque niveau s’affiche dans l’&lt;Outlet /&gt; du niveau au-dessus</strong> (lignes{' '}
            {niveaux
              .filter((n) => n.outlet)
              .map((n) => n.outlet)
              .join(' et ')}
            ). {niveaux.length > 2 ? 'La liste du catalogue reste : seul ce qui est sous son Outlet change.' : ''}
          </div>
        </li>
      </>
    )
  }

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noter} onChangeCapture={noter}>
          <DemoRoutesImbriquees />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {titre && (
          <p>
            <strong>Notion : {titre}</strong>
          </p>
        )}
        {!geste ? (
          <p className="consigne">
            Cliquez « Catalogue », choisissez une ville, ouvrez une formation, puis « Fermer » ou « Accueil sans historique » : le code à
            droite montre les lignes en jeu.
          </p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {etapes}
          </ol>
        )}
        <p>
          <small>
            Historique (reconstitué) : <code>{historique.pile.join('  →  ')}</code>
          </small>
        </p>
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function Racine')} reperes={reperes} />
    </div>
  )
}
