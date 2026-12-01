export const titre = 'D1 · TypeScript en 10 exemples'
export const objectif = 'Lire et écrire le TypeScript courant d’un projet React en s’appuyant sur ce qu’un développeur Java connaît déjà : unions, génériques, types dérivés.'

// 1. Typage STRUCTUREL : seule la forme compte (en Java, le nom du type compte)
interface Personne {
  nom: string
}
class Etudiant {
  nom: string
  constructor(nom: string) {
    this.nom = nom
  }
}
const p: Personne = new Etudiant('Alex') // OK sans « implements »

// 2. Inférence : pas besoin d'annoter ce que TS devine
const places = 32 // number

// 3. Union de littéraux : l'enum « léger » (erasableSyntaxOnly interdit les enum TS)
type Statut = 'brouillon' | 'publiee'

// 4. Union discriminée + narrowing : le switch « sait » quel cas il traite
type Etat =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: string[] }
  | { statut: 'erreur'; message: string }
function decrire(etat: Etat): string {
  switch (etat.statut) {
    case 'chargement':
      return 'Chargement…'
    case 'succes':
      return `${etat.donnees.length} éléments` // ici etat.donnees existe
    case 'erreur':
      return etat.message
  }
}

// 5. Optionnel et null : ?. et ?? (strict est activé par défaut en TS 6)
function ville(adresse?: { ville?: string }) {
  return adresse?.ville ?? 'inconnue'
}

// 6. Générique : comme List<T> en Java
function premier<T>(liste: T[]): T | undefined {
  return liste[0]
}

// 7. type vs interface : interface pour un objet extensible, type pour le reste (unions, alias)
type Identifiant = string | number

// 8. Types utilitaires : dérivés d'un type existant, sans le recopier
interface Formation {
  id: string
  intitule: string
  places: number
}
type Modification = Partial<Omit<Formation, 'id'>> // tous les champs sauf id, facultatifs

// 9. Record : une Map<K, V> en objet
const libelles: Record<Statut, string> = { brouillon: 'Brouillon', publiee: 'Publiée' }

// 10. satisfies : vérifier sans élargir le type
const config = { port: 5174, mode: 'dev' } satisfies Record<string, string | number>

export default function DemoTypeScript() {
  const modif: Modification = { places: 40 }
  const id: Identifiant = 42
  return (
    <ul>
      <li>1. {p.nom}</li>
      <li>2. {places + 1}</li>
      <li>4. {decrire({ statut: 'succes', donnees: ['a', 'b'] })}</li>
      <li>5. {ville()}</li>
      <li>6. {premier(['BTS', 'BUT'])}</li>
      <li>7. {id}</li>
      <li>8. {JSON.stringify(modif)}</li>
      <li>9. {libelles.publiee}</li>
      <li>10. {config.port.toFixed(0)}</li>
    </ul>
  )
}
