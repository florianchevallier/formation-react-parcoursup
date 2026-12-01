import { useState, type ReactNode } from 'react'

export const titre = 'D23 · Composition : children et props de type ReactNode'
export const objectif = 'Savoir construire un cadre réutilisable avec children et des props de type ReactNode, plutôt que de faire descendre dix props.'

// children : ce qui est placé entre les balises. Un cadre réutilisable, avec un « trou ».
function Encadre({ titre, actions, children }: { titre: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="carte">
      <h2>{titre}</h2>
      {children}
      {actions && <p>{actions}</p>}
    </section>
  )
}

export default function DemoComposition() {
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <Encadre titre="BUT Informatique" actions={<button onClick={() => setOuvert(!ouvert)}>Détails</button>}>
        <p>IUT Paul-Sabatier · Toulouse</p>
        {ouvert && <p>120 places, trois parcours.</p>}
      </Encadre>
      <Encadre titre="Sans action">
        <p>Le même cadre, un autre contenu.</p>
      </Encadre>
    </>
  )
}
