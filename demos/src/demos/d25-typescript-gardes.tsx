export const titre = 'D25 · TypeScript : unknown, gardes, as const, keyof'
export const objectif = 'Savoir traiter une donnée inconnue avec unknown et une garde de type plutôt qu’avec any, et dériver des types avec as const et keyof.'

interface Formation {
  id: string
  intitule: string
  places: number
}

// 1. any désactive le contrôle : la faute de frappe compile, et plante à l'exécution
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- volontaire : c'est le contre-exemple
function lireAny(json: any) {
  return json.place.toFixed(0)
}

// 2. Garde de type : une fonction qui renvoie « x is Formation »
function estFormation(x: unknown): x is Formation {
  return (
    typeof x === 'object' && x !== null && 'id' in x && 'intitule' in x && 'places' in x &&
    typeof x.places === 'number'
  )
}
function lireUnknown(json: unknown): string {
  if (estFormation(json)) return `${json.intitule} : ${json.places} places` // ici json est une Formation
  return 'donnée invalide'
}

// 3. as const : les littéraux gardent leur valeur exacte, en lecture seule
const MODES = ['initiale', 'apprentissage'] as const
type Mode = (typeof MODES)[number] // 'initiale' | 'apprentissage'

// 4. keyof : l'union des noms de champs d'un type
type Champ = keyof Formation // 'id' | 'intitule' | 'places'
function valeur(f: Formation, champ: Champ) {
  return f[champ]
}

// 5. Générique contraint : T doit au moins avoir un id
function parId<T extends { id: string }>(liste: readonly T[], id: string): T | undefined {
  return liste.find((x) => x.id === id)
}

// 6. readonly : catalogue.push(…) ne compile pas (TS2339)
const catalogue: readonly Formation[] = [{ id: 'f3', intitule: 'BUT Informatique', places: 120 }]

export default function DemoTypeScriptGardes() {
  let erreurAny = ''
  try {
    lireAny({ places: 12 })
  } catch (e) {
    erreurAny = (e as Error).message
  }
  const mode: Mode = MODES[1]
  return (
    <ul>
      <li>1. any : {erreurAny}</li>
      <li>
        2. unknown : {lireUnknown({ id: 'f3', intitule: 'BUT Informatique', places: 120 })} · {lireUnknown({ nom: 'x' })}
      </li>
      <li>3. as const : {mode}</li>
      <li>4. keyof : {valeur(catalogue[0], 'places')}</li>
      <li>5. générique contraint : {parId(catalogue, 'f3')?.intitule}</li>
    </ul>
  )
}
