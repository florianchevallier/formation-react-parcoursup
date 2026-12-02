import { useState, type ChangeEvent, type MouseEvent } from 'react'
import source from '../demos/d12-optimiste.tsx?raw'
import DemoOptimiste from '../demos/d12-optimiste'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

type Trace =
  | { geste: 'case'; refuser: boolean }
  | {
      geste: 'clic'
      avant: boolean
      refuser: boolean
      // Vrai dès que le bouton a été vu occupé : la transition a commencé
      occupe?: boolean
      // Clics de plus pendant l'attente : chacun relance basculer
      encore?: number
      // Connu quand la transition est finie
      fin?: 'confirme' | 'refuse'
    }

const libelle = (v: boolean) => (v ? 'En favori' : 'Mettre en favori')

export default function VisuOptimiste() {
  const [trace, setTrace] = useState<Trace | null>(null)

  // Le clic sur le bouton : on note ce qu'il affichait et si la case « Le serveur refuse » est cochée
  function clic(e: MouseEvent<HTMLDivElement>) {
    const bouton = (e.target as HTMLElement).closest('button[aria-pressed]')
    if (!bouton) return
    if (bouton.getAttribute('aria-busy') === 'true') {
      if (trace?.geste === 'clic') setTrace({ ...trace, encore: (trace.encore ?? 0) + 1 })
      return
    }
    const refuser = e.currentTarget.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked ?? false
    setTrace({ geste: 'clic', avant: bouton.getAttribute('aria-pressed') === 'true', refuser })
  }

  function caseCochee(e: ChangeEvent<HTMLDivElement>) {
    setTrace({ geste: 'case', refuser: (e.target as unknown as HTMLInputElement).checked })
  }

  // La transition se termine quand le bouton n'est plus « occupé » (aria-busy, lu dans la démo)
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    const bouton = racine.querySelector('button[aria-pressed]')
    if (trace?.geste !== 'clic' || trace.fin || !bouton) return
    if (bouton.getAttribute('aria-busy') === 'true') {
      if (!trace.occupe) setTrace({ ...trace, occupe: true })
      return
    }
    if (!trace.occupe) return
    setTrace({ ...trace, fin: racine.querySelector('.erreur') ? 'refuse' : 'confirme' })
  })

  const l = {
    bouton: ligneDe(source, 'onClick={basculer}'),
    caseRefus: ligneDe(source, 'setRefuser(e.target.checked)'),
    optimiste: ligneDe(source, 'setFavoriOptimiste(!favori)'),
    attente: ligneDe(source, 'await attendre(1000)'),
    vraie: ligneDe(source, 'setFavori(await'),
    refus: ligneDe(source, 'if (refuser) throw'),
    capture: ligneDe(source, 'setErreur((e'),
  }
  const reperes: Record<number, number> = !trace
    ? {}
    : trace.geste === 'case'
      ? { [l.caseRefus]: 1, [l.refus]: 2 }
      : trace.fin === 'refuse'
        ? { [l.bouton]: 1, [l.optimiste]: 2, [l.attente]: 3, [l.refus]: 4, [l.capture]: 4 }
        : trace.fin === 'confirme'
          ? { [l.bouton]: 1, [l.optimiste]: 2, [l.attente]: 3, [l.vraie]: 4 }
          : { [l.bouton]: 1, [l.optimiste]: 2, [l.attente]: 3 }

  // Ce que vaut chaque variable à l'étape en cours
  const clicEnCours = trace?.geste === 'clic' ? trace : null
  const voulu = clicEnCours ? !clicEnCours.avant : false
  const favori = clicEnCours?.fin === 'confirme' ? voulu : (clicEnCours?.avant ?? false)
  const affiche = !clicEnCours || clicEnCours.fin ? favori : voulu

  return (
    <div className="visu">
      <div>
        <div ref={ref} onClickCapture={clic} onChangeCapture={caseCochee}>
          <DemoOptimiste />
        </div>

        {clicEnCours && (
          <p>
            <code>favoriAffiche = {String(affiche)}</code> (affiché) · <code>favori = {String(favori)}</code> (la vraie valeur)
          </p>
        )}

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">Cliquez sur « Mettre en favori ».</p>
        ) : trace.geste === 'case' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>setRefuser({String(trace.refuser)})</strong> (ligne {l.caseRefus}) : <code>refuser</code> passe de {String(!trace.refuser)} à{' '}
                {String(trace.refuser)}. React redessine la case, rien d’autre ne bouge.
              </div>
            </li>
            <li>
              <div>
                <strong>Au prochain clic sur le favori</strong>, enregistrerFavori recevra <code>refuser = {String(trace.refuser)}</code> :{' '}
la ligne {l.refus} {trace.refuser ? 'lèvera une erreur.' : 'laissera passer, le serveur acceptera.'}
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle basculer</strong> (ligne {l.bouton}), qui démarre une transition.
              </div>
            </li>
            <li>
              <div>
                <strong>setFavoriOptimiste({String(voulu)})</strong> (ligne {l.optimiste}) : dès le clic, le bouton affiche « {libelle(voulu)} », sans
                attendre le serveur. La vraie valeur <code>favori</code> n’a pas changé.
              </div>
            </li>
            <li>
              <div>
                <strong>enregistrerFavori attend le serveur</strong> (ligne {l.attente}), 1 seconde. {trace.fin ? '' : 'En cours…'} Tant que la transition
                dure, React garde la valeur optimiste.
                {trace.encore !== undefined && (
                  <p>
                    <small>
                      {trace.encore} clic{trace.encore > 1 ? 's' : ''} de plus pendant l’attente : chacun rappelle basculer avec <code>favori</code>{' '}
                      inchangé, donc la même valeur optimiste, et envoie un appel de plus au serveur.
                    </small>
                  </p>
                )}
              </div>
            </li>
            {trace.fin === 'confirme' && (
              <li>
                <div>
                  <strong>Le serveur accepte : setFavori({String(voulu)})</strong> (ligne {l.vraie}). La vraie valeur rejoint la valeur optimiste, la
                  transition se termine : le bouton ne change pas.
                </div>
              </li>
            )}
            {trace.fin === 'refuse' && (
              <li>
                <div>
                  <strong>Le serveur refuse</strong> (ligne {l.refus}) : l’erreur est attrapée ligne {l.capture}, setFavori n’est jamais appelé. La
                  transition se termine : useOptimistic oublie la valeur optimiste et le bouton revient à <code>favori</code>, « {libelle(favori)} ».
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
