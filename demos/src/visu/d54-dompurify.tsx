import DOMPurify from 'dompurify'
import { useState, type ChangeEvent } from 'react'
import source from '../demos/d54-dompurify.tsx?raw'
import DemoDomPurify, { PIEGE } from '../demos/d54-dompurify'
import { CodeSource, ligneDe } from './CodeSource'
import './d54-dompurify.css'

// Pourquoi DOMPurify retire chaque chose
function danger(nom: string, attribut: boolean) {
  if (!attribut && nom === 'script') return 'du JavaScript exécuté dès l’insertion'
  if (attribut && nom.startsWith('on')) return 'du JavaScript lancé par un événement (erreur de chargement, clic…)'
  if (attribut && nom === 'href') return 'un lien javascript: qui exécute du code au clic'
  return attribut ? 'attribut non autorisé' : 'balise non autorisée'
}

export default function VisuDomPurify() {
  const [html, setHtml] = useState(PIEGE)
  const [aTape, setATape] = useState(false)

  // Même appel que la démo, sur le même texte : DOMPurify.removed décrit ce dernier appel
  const sain = DOMPurify.sanitize(html)
  const retires = DOMPurify.removed.map((r) =>
    'element' in r
      ? { quoi: `balise <${r.element.nodeName.toLowerCase()}>`, sur: '', pourquoi: danger(r.element.nodeName.toLowerCase(), false) }
      : { quoi: `attribut ${r.attribute?.name}`, sur: `<${r.from.nodeName.toLowerCase()}>`, pourquoi: danger(r.attribute?.name ?? '', true) },
  )

  const l = {
    saisie: ligneDe(source, 'setHtml(e.target.value)'),
    etat: ligneDe(source, 'useState(PIEGE)'),
    sanitize: ligneDe(source, 'DOMPurify.sanitize(html)'),
    removed: ligneDe(source, 'DOMPurify.removed.map'),
    insertion: ligneDe(source, 'dangerouslySetInnerHTML={{'),
  }

  return (
    <div className="visu">
      <div>
        {/* La vraie démo ; on écoute la saisie de son textarea (l'événement remonte jusqu'ici) */}
        <div
          className="visu-d54"
          onChange={(e: ChangeEvent<HTMLDivElement>) => {
            if (e.target instanceof HTMLTextAreaElement) {
              setHtml(e.target.value)
              setATape(true)
            }
          }}
        >
          <DemoDomPurify />
        </div>

        <h2>Ce qui vient de se passer</h2>
        <ol className="etapes" aria-live="polite">
          <li>
            <div>
              {aTape ? (
                <>
                  <strong>Vous modifiez le texte</strong> : setHtml (ligne {l.saisie}) range le nouveau HTML, React redessine.
                </>
              ) : (
                <>
                  <strong>Premier rendu</strong> : html vaut le texte piégé PIEGE (ligne {l.etat}). Modifiez-le pour voir la suite changer.
                </>
              )}
            </div>
          </li>
          <li>
            <div>
              <strong>DOMPurify.sanitize</strong> (ligne {l.sanitize}) relit ce HTML et retire tout ce qui peut exécuter du code. DOMPurify.removed (ligne {l.removed}) en garde la liste :
              {retires.length === 0 ? (
                <p>
                  <small>Rien à retirer.</small>
                </p>
              ) : (
                retires.map((r, i) => (
                  <p key={i}>
                    · <code>{r.quoi}</code>
                    {r.sur && <> sur {r.sur}</>} : {r.pourquoi}
                  </p>
                ))
              )}
            </div>
          </li>
          <li>
            <div>
              <strong>Seul le HTML assaini entre dans la page</strong>, par dangerouslySetInnerHTML (ligne {l.insertion}) :
              <code className="valeur">{sain || '(vide)'}</code>
            </div>
          </li>
        </ol>
      </div>

      <CodeSource
        source={source}
        debut={ligneDe(source, 'export const PIEGE')}
        reperes={{ [aTape ? l.saisie : l.etat]: 1, [l.sanitize]: 2, [l.removed]: 2, [l.insertion]: 3 }}
      />
    </div>
  )
}
