import { memo, useState } from 'react'
import source from '../demos/d10-contexte.tsx?raw'
import DemoContexte from '../demos/d10-contexte'
import { CodeSource, ligneDe } from './CodeSource'

// La vraie démo, protégée des rendus de cette page
const Demo = memo(DemoContexte)

const L = {
  clic: ligneDe(source, 'setRole(role ==='),
  objet: ligneDe(source, 'const utilisateur: Utilisateur ='),
  passePage: ligneDe(source, '<FicheSans utilisateur={utilisateur} />'),
  passeFiche: ligneDe(source, '<BoutonModifierSans role='),
  fournisseur: ligneDe(source, '<FournisseurUtilisateur utilisateur={utilisateur}>'),
  depose: ligneDe(source, '<UtilisateurContext value='),
  litBouton: ligneDe(source, 'const { role } = useUtilisateur()'),
  use: ligneDe(source, 'use(UtilisateurContext)'),
}

export default function VisuContexte() {
  // La démo part de « lecteur » et chaque clic bascule : on suit le rôle en comptant les clics
  const [clics, setClics] = useState(0)
  const role = clics % 2 === 1 ? 'gestionnaire' : 'lecteur'

  return (
    <div className="visu">
      <div>
        <div
          onClickCapture={(e) => {
            if ((e.target as HTMLElement).closest('button')?.textContent?.startsWith('Changer de rôle')) setClics((n) => n + 1)
          }}
        >
          <Demo />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {clics === 0 ? (
          <p className="consigne">
            Cliquez sur « Changer de rôle » : les deux arbres affichent la même chose, mais la donnée n’y voyage pas de la même façon.
          </p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle setRole</strong> (ligne {L.clic}). DemoContexte se redessine et fabrique un nouvel objet
                utilisateur (ligne {L.objet}).
                <code className="valeur">{`{ nom: 'Camille', role: '${role}' }`}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Sans contexte, l’objet passe de main en main.</strong> Page le reçoit et le donne à Fiche (ligne{' '}
                {L.passePage}), qui donne role au bouton (ligne {L.passeFiche}). Page et Fiche le transmettent sans s’en servir.
              </div>
            </li>
            <li>
              <div>
                <strong>Avec contexte, le fournisseur le dépose en haut</strong> (lignes {L.fournisseur} et {L.depose}). Page ne
                reçoit rien. BoutonModifier va le chercher lui-même : useUtilisateur() (ligne {L.litBouton}) appelle
                use(UtilisateurContext) (ligne {L.use}).
                <code className="valeur">
                  Modifier : {role === 'gestionnaire' ? 'actif (role vaut gestionnaire)' : 'grisé (role vaut lecteur)'}
                </code>
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource
        source={source}
        debut={ligneDe(source, '// 1. Le contrat')}
        reperes={
          clics === 0
            ? {}
            : {
                [L.clic]: 1,
                [L.objet]: 1,
                [L.passePage]: 2,
                [L.passeFiche]: 2,
                [L.fournisseur]: 3,
                [L.depose]: 3,
                [L.litBouton]: 3,
                [L.use]: 3,
              }
        }
      />
    </div>
  )
}
