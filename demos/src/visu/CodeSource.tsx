import type { ReactNode } from 'react'
import './visu.css'

// Numéro (à partir de 1) de la première ligne qui contient le motif : les repères suivent le fichier même s'il bouge
export function ligneDe(source: string, motif: string, apres = 0): number {
  // Les lignes titre et objectif décrivent la démo en français : un motif ne doit pas s'y accrocher
  const index = source
    .split('\n')
    .findIndex((texte, i) => i + 1 > apres && texte.includes(motif) && !/^export const (titre|objectif) =/.test(texte))
  if (index === -1) throw new Error(`Motif introuvable dans la source : ${motif}`)
  return index + 1
}

// Coloration volontairement simple, ligne par ligne (un commentaire /* */ sur plusieurs lignes n'est pas reconnu)
const JETONS =
  /(?<commentaire>\/\/.*|\/\*.*?\*\/|\{\/\*.*?\*\/\})|(?<chaine>'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(?<balise><\/?[A-Za-z][\w.]*|\/?>)|(?<mot>\b(?:import|export|from|default|const|let|function|return|if|else|switch|case|type|interface|async|await|new|typeof|as|of|in|for|while|try|catch|finally|throw|null|undefined|true|false|void)\b)|(?<nombre>\b\d+(?:\.\d+)?\b)|(?<appel>\b[A-Za-z_]\w*(?=\())/g

export function colorer(texte: string): ReactNode[] {
  const morceaux: ReactNode[] = []
  let fin = 0
  for (const m of texte.matchAll(JETONS)) {
    if (m.index > fin) morceaux.push(texte.slice(fin, m.index))
    const sorte = Object.entries(m.groups ?? {}).find(([, v]) => v !== undefined)?.[0]
    morceaux.push(
      <span key={m.index} className={`j-${sorte}`}>
        {m[0]}
      </span>,
    )
    fin = m.index + m[0].length
  }
  if (fin < texte.length) morceaux.push(texte.slice(fin))
  return morceaux
}

interface Props {
  source: string
  // Pastilles numérotées posées sur certaines lignes : { 30: 1, 17: 2 }
  reperes?: Record<number, number>
  debut?: number
  fin?: number
}

// Le vrai fichier de la démo, avec les lignes qui viennent de s'exécuter mises en avant
export function CodeSource({ source, reperes = {}, debut = 1, fin }: Props) {
  const lignes = source.replace(/\n$/, '').split('\n')
  return (
    <pre className="code-source">
      {lignes.slice(debut - 1, fin).map((texte, i) => {
        const numero = debut + i
        const repere = reperes[numero]
        return (
          <div key={numero} className={repere ? 'ligne active' : 'ligne'}>
            <span className="numero">{repere ? <b>{repere}</b> : numero}</span>
            <code>{texte ? colorer(texte) : ' '}</code>
          </div>
        )
      })}
    </pre>
  )
}
