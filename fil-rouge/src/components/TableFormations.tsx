import { useState } from 'react'
import type { Formation } from '../types'

interface Props {
  formations: Formation[]
  // TP2b : facultatives. Sans elles, la table reste celle du TP1, sans colonne « Favori ».
  favoris?: string[]
  onBasculerFavori?: (id: string) => void
}

export function TableFormations({ formations, favoris = [], onBasculerFavori }: Props) {
  // Bonus 2 : le state garde le choix de tri, pas les données. Les hooks avant tout retour anticipé.
  const [tri, setTri] = useState<'none' | 'ascending' | 'descending'>('none')

  if (formations.length === 0) return <p>Aucune formation.</p>

  // Bonus 1 : donnée dérivée, recalculée à chaque rendu
  const total = formations.reduce((somme, formation) => somme + formation.places, 0)

  // On trie une copie : sort trie en place et modifierait la liste du parent
  const lignes = [...formations]
  if (tri === 'descending') lignes.sort((a, b) => b.places - a.places)
  if (tri === 'ascending') lignes.sort((a, b) => a.places - b.places)

  function cliquerPlaces() {
    if (tri === 'descending') setTri('ascending')
    else setTri('descending')
  }

  return (
    <table>
      <caption>
        {formations.length} formations · {total} places
      </caption>
      <thead>
        <tr>
          <th scope="col">Intitulé</th>
          <th scope="col">Établissement</th>
          <th scope="col">Ville</th>
          <th scope="col" aria-sort={tri}>
            <button type="button" onClick={cliquerPlaces}>
              Places
            </button>
          </th>
          <th scope="col">Statut</th>
          {onBasculerFavori && <th scope="col">Favori</th>}
        </tr>
      </thead>
      <tbody>
        {lignes.map((f) => (
          // key = identifiant métier, jamais l'index du tableau
          <tr key={f.id}>
            <td>{f.intitule}</td>
            <td>{f.etablissement}</td>
            <td>{f.ville}</td>
            <td>{f.places}</td>
            <td>{f.statut === 'publiee' ? 'Publiée' : 'Brouillon'}</td>
            {onBasculerFavori && (
              <td>
                {/* aria-pressed : un bouton à deux états, enfoncé quand la formation est en favori */}
                <button type="button" aria-pressed={favoris.includes(f.id)} onClick={() => onBasculerFavori(f.id)}>
                  Favori
                </button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
