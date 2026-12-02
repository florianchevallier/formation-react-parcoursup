import { createContext, use, useState, type ReactNode } from 'react'

export const titre = 'D10 · Context API (≈ injection de dépendances)'
export const objectif = 'Comprendre comment un contexte fournit une donnée lue partout sans la passer de prop en prop, et l’exposer par un hook useXxx() sûr.'

interface Utilisateur {
  nom: string
  role: 'lecteur' | 'gestionnaire'
}

// 1. Le contrat (valeur par défaut null = « pas de fournisseur »)
const UtilisateurContext = createContext<Utilisateur | null>(null)

// 2. Le fournisseur : <UtilisateurContext value={…}> donne la valeur à tous les composants en dessous
function FournisseurUtilisateur({ utilisateur, children }: { utilisateur: Utilisateur; children: ReactNode }) {
  return <UtilisateurContext value={utilisateur}>{children}</UtilisateurContext>
}

// 3. Le point d'accès, avec une erreur claire si on oublie le fournisseur
function useUtilisateur() {
  const u = use(UtilisateurContext)
  if (!u) throw new Error('useUtilisateur doit être appelé sous <FournisseurUtilisateur>')
  return u
}

// 4. Avec le contexte : Page ne reçoit rien, Fiche et BoutonModifier lisent le contexte eux-mêmes
function Page() {
  return (
    <div className="carte">
      <strong>Page</strong> : aucune prop
      <Fiche />
    </div>
  )
}
function Fiche() {
  const { nom } = useUtilisateur()
  return (
    <div className="carte">
      <strong>Fiche</strong> : aucune prop, lit le contexte. Connecté : {nom} <BoutonModifier />
    </div>
  )
}
function BoutonModifier() {
  const { role } = useUtilisateur()
  return <div className="carte"><strong>BoutonModifier</strong> : aucune prop, lit le contexte <button disabled={role !== 'gestionnaire'}>Modifier</button></div>
}

// 5. Pour comparer, sans contexte : chaque niveau reçoit utilisateur, même s'il ne fait que le passer
function PageSans({ utilisateur }: { utilisateur: Utilisateur }) {
  return (
    <div className="carte">
      <strong>Page</strong> : reçoit utilisateur, juste pour le passer
      <FicheSans utilisateur={utilisateur} />
    </div>
  )
}
function FicheSans({ utilisateur }: { utilisateur: Utilisateur }) {
  return (
    <div className="carte">
      <strong>Fiche</strong> : reçoit utilisateur, passe role. Connecté : {utilisateur.nom}{' '}
      <BoutonModifierSans role={utilisateur.role} />
    </div>
  )
}
function BoutonModifierSans({ role }: { role: Utilisateur['role'] }) {
  return <div className="carte"><strong>BoutonModifier</strong> : reçoit role <button disabled={role !== 'gestionnaire'}>Modifier</button></div>
}

export default function DemoContexte() {
  const [role, setRole] = useState<Utilisateur['role']>('lecteur')
  const utilisateur: Utilisateur = { nom: 'Camille', role }
  return (
    <>
      <button onClick={() => setRole(role === 'lecteur' ? 'gestionnaire' : 'lecteur')}>Changer de rôle ({role})</button>
      <h2>Sans contexte : utilisateur passe de main en main</h2>
      <PageSans utilisateur={utilisateur} />
      <h2>Avec contexte : personne ne le transmet</h2>
      <FournisseurUtilisateur utilisateur={utilisateur}>
        <Page />
      </FournisseurUtilisateur>
    </>
  )
}
