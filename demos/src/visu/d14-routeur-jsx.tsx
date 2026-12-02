import { useEffect, useState, useSyncExternalStore, type MouseEvent } from 'react'
import { matchRoutes } from 'react-router'
import source from '../demos/d14-routeur-jsx.tsx?raw'
import DemoRouteur, { router } from '../demos/d14-routeur-jsx'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

const lireEtat = () => router.state

// La ligne <Route …> d'une route, retrouvée par son texte
function ligneDeRoute(route: { index?: boolean; path?: string }) {
  return ligneDe(source, route.index ? '<Route index' : `<Route path="${route.path}"`)
}

export default function VisuRouteur() {
  const etat = useSyncExternalStore(router.subscribe, lireEtat)
  // La page n'explique rien tant qu'on n'a pas navigué depuis son affichage
  const [depart] = useState(etat)
  const url = etat.location.pathname
  // L'URL que la démo affiche vraiment : elle peut rester en arrière pendant le chargement d'une page lente
  const [urlAffichee, setUrlAffichee] = useState(url)
  const [attente, setAttente] = useState<{ url: string; debut: number; ms?: number } | null>(null)
  // Le geste qui a lancé la navigation : un lien (son `to`, dans le Layout ou dans la page affichée) ou le bouton Retour
  const [geste, setGeste] = useState<{ ligne: number; to?: string } | null>(null)

  function clic(e: MouseEvent<HTMLDivElement>) {
    const cible = e.target as HTMLElement
    const lien = cible.closest('a')
    if (lien) {
      const to = lien.getAttribute('href') ?? ''
      // Un lien hors du <nav> est dans la page affichée par l'Outlet (Liste) : on cherche sa ligne après function Liste
      const apres = lien.closest('nav') ? 0 : ligneDe(source, 'function Liste')
      setGeste({ ligne: ligneDe(source, `to="${to}"`, apres), to })
    } else if (cible.closest('button')?.textContent === 'Retour') setGeste({ ligne: ligneDe(source, 'navigate(-1)') })
  }

  const ref = useObserverDom<HTMLDivElement>((racine) => {
    const affichee = racine.querySelector('p code')?.textContent ?? ''
    if (affichee === urlAffichee) return
    setUrlAffichee(affichee)
    if (attente && attente.url === affichee) setAttente({ ...attente, ms: Math.round(performance.now() - attente.debut) })
  })

  // Chaque navigation du routeur lance le chronomètre ; il s'arrête quand la démo affiche la nouvelle URL
  useEffect(() => router.subscribe((s) => setAttente({ url: s.location.pathname, debut: performance.now() })), [])

  const choix = matchRoutes(router.routes, url) ?? []
  const choisie = choix.at(-1)
  const ligneChoisie = choisie ? ligneDeRoute(choisie.route) : 0
  const element = source.split('\n')[ligneChoisie - 1]?.match(/element=\{(.*)\} \/>/)?.[1]
  const params = Object.entries(choisie?.params ?? {}).filter(([nom]) => nom !== '*')
  const premiere = etat !== depart
  const l = { racine: ligneDe(source, '<Route path="/" element={<Layout />}>'), outlet: ligneDe(source, '<Outlet />') }
  // Le composant de la route est-il chargé à la demande (const PageLente = lazy(…)) ?
  const nom = element?.match(/^<(\w+)/)?.[1]
  const reperes = premiere ? { ...(geste ? { [geste.ligne]: 1 } : {}), [ligneChoisie]: 2, [l.racine]: 3, [l.outlet]: 4 } : {}
  const lente = attente && attente.url === url && source.includes(`const ${nom} = lazy(`) && (attente.ms ?? Infinity) > 100

  return (
    <div className="visu">
      <div>
        <div ref={ref} onClickCapture={clic}>
          <DemoRouteur />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!premiere ? (
          <p className="consigne">Cliquez sur « Formations ».</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {geste && (
              <li>
                <div>
                  {geste.to ? (
                    <>
                      <strong>
                        Le lien <code>to="{geste.to}"</code>
                      </strong>{' '}
                      (ligne {geste.ligne}) demande au routeur cette URL, sans recharger la page ni appeler le serveur.
                    </>
                  ) : (
                    <>
                      <strong>navigate(-1)</strong> (ligne {geste.ligne}) revient à l’URL précédente de l’historique du routeur, comme le bouton Précédent
                      du navigateur.
                    </>
                  )}
                </div>
              </li>
            )}
            <li>
              <div>
                <strong>Le routeur cherche la route de {url}</strong> et choisit <code>{choisie?.route.index ? 'index' : choisie?.route.path}</code>{' '}
                (ligne {ligneChoisie}).
                {params.length > 0 && <code className="valeur">{params.map(([nom, valeur]) => `${nom} = '${valeur}'`).join(' · ')}</code>}
              </div>
            </li>
            <li>
              <div>
                <strong>La route racine porte le Layout</strong> (ligne {l.racine}) : il reste affiché, seul le contenu de l’Outlet change.
              </div>
            </li>
            <li>
              <div>
                <strong>L’Outlet du Layout</strong> (ligne {l.outlet}) affiche l’élément de la route choisie : <code>{element}</code>.
                {lente && (
                  <p>
                    <small>
                      {attente.ms === undefined
                        ? 'Son code n’est pas encore téléchargé (lazy) : React garde l’ancienne page affichée pendant le chargement…'
                        : `Son code a mis ${attente.ms} ms à arriver (lazy) : pendant ce temps, React a gardé l’ancienne page et l’ancienne URL affichées.`}
                    </small>
                  </p>
                )}
              </div>
            </li>
          </ol>
        )}
      </div>

      {/* Deux extraits du même fichier : les routes, puis le Layout et son Outlet */}
      <div style={{ display: 'grid', gap: '1rem' }}>
        <CodeSource source={source} debut={ligneDe(source, 'export const router')} reperes={reperes} />
        <CodeSource source={source} debut={ligneDe(source, 'function Layout')} fin={ligneDe(source, 'const PageLente') - 2} reperes={reperes} />
      </div>
    </div>
  )
}
