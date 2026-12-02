import { memo, useState } from 'react'
import source from '../demos/d38-contexte-decoupe.tsx?raw'
import DemoContexteDecoupe from '../demos/d38-contexte-decoupe'
import { CodeSource, ligneDe } from './CodeSource'

// La vraie démo, protégée des rendus de cette page : ses compteurs ne bougent que pour ses propres raisons
const Demo = memo(DemoContexteDecoupe)

const L = {
  clic: ligneDe(source, 'setTheme((t)'),
  tout: ligneDe(source, '<ToutContext value'),
  utilisateur: ligneDe(source, '<UtilisateurContext value'),
  theme: ligneDe(source, '<ThemeContext value'),
  litTout: ligneDe(source, 'use(ToutContext)'),
  litDecoupe: ligneDe(source, 'use(UtilisateurContext)'),
  litTheme: ligneDe(source, 'use(ThemeContext)'),
}

export default function VisuContexteDecoupe() {
  // La démo part de « clair » et chaque clic bascule : on suit le thème en comptant les clics
  const [clics, setClics] = useState(0)
  const theme = clics % 2 === 1 ? 'sombre' : 'clair'

  return (
    <div className="visu">
      <div>
        <div
          onClickCapture={(e) => {
            if ((e.target as HTMLElement).closest('button')?.textContent === 'Changer le thème') setClics((n) => n + 1)
          }}
        >
          <Demo />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {clics === 0 ? (
          <p className="consigne">
            Cliquez sur « Changer le thème » et regardez les compteurs : seuls les composants qui lisent une valeur qui a changé
            devraient se redessiner.
          </p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle setTheme</strong> (ligne {L.clic}). DemoContexteDecoupe se redessine, puis Fournisseurs.
                <code className="valeur">theme : '{theme}'</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Les fournisseurs reçoivent leurs valeurs.</strong> ToutContext reçoit un objet neuf (ligne {L.tout}) : pour
                React, c’est une nouvelle valeur, même si l’utilisateur n’a pas bougé. ThemeContext passe à '{theme}' (ligne{' '}
                {L.theme}). UtilisateurContext reçoit toujours 'camille' (ligne {L.utilisateur}) : rien ne change.
                <code className="valeur">{`ToutContext : { utilisateur: 'camille', theme: '${theme}' }`}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>React redessine chaque lecteur dont le contexte a changé</strong>, même à travers memo (memo ne compare que
                les props). LitUtilisateurTout (ligne {L.litTout}) : oui, alors qu’il ne lit que l’utilisateur. LitTheme (ligne{' '}
                {L.litTheme}) : oui. LitUtilisateurDecoupe (ligne {L.litDecoupe}) : non, son compteur reste à 1.
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource
        source={source}
        debut={ligneDe(source, '// Un compteur de rendus visible')}
        fin={ligneDe(source, '// Compte les rendus de son parent') - 2}
        reperes={clics === 0 ? {} : { [L.clic]: 1, [L.tout]: 2, [L.theme]: 2, [L.litTout]: 3, [L.litTheme]: 3 }}
      />
    </div>
  )
}
