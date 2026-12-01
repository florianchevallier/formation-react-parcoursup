import { memo, useState, useTransition } from 'react'

export const titre = 'D39 · useTransition : un clic qui ne bloque pas'
export const objectif = 'Comprendre qu’envelopper un setState dans startTransition le rend interruptible, pour qu’un rendu lent ne bloque plus les clics suivants.'

// Un onglet volontairement lent : 300 lignes qui prennent chacune ~1 ms à rendre
const OngletLent = memo(function OngletLent() {
  const lignes = Array.from({ length: 300 }, (_, i) => <LigneLente key={i} n={i} />)
  return <ul>{lignes}</ul>
})
// Lenteur simulée : une boucle qui occupe le processeur pendant `ms` millisecondes
function occuper(ms: number) {
  const debut = performance.now()
  while (performance.now() - debut < ms) {
    // on attend
  }
}
function LigneLente({ n }: { n: number }) {
  occuper(1)
  return <li>Ligne {n}</li>
}

type Onglet = 'accueil' | 'lent' | 'contact'

export default function DemoTransition() {
  const [onglet, setOnglet] = useState<Onglet>('accueil')
  const [avecTransition, setAvecTransition] = useState(false)
  const [enCours, demarrer] = useTransition()

  const choisir = (o: Onglet) => (avecTransition ? demarrer(() => setOnglet(o)) : setOnglet(o))

  return (
    <div className="carte">
      <label>
        <input type="checkbox" checked={avecTransition} onChange={(e) => setAvecTransition(e.target.checked)} /> Avec startTransition
      </label>
      <nav>
        {(['accueil', 'lent', 'contact'] as const).map((o) => (
          <button key={o} onClick={() => choisir(o)} disabled={o === onglet}>
            {o}
          </button>
        ))}
        {enCours && <span> chargement de l’onglet…</span>}
      </nav>
      {onglet === 'accueil' && <p>Accueil : cliquez « lent » puis tout de suite « contact ».</p>}
      {onglet === 'lent' && <OngletLent />}
      {onglet === 'contact' && <p>Contact</p>}
    </div>
  )
}
