import { useSearchParams } from 'react-router'
import type { Filtres } from '../components/filtrer'
import type { Mode } from '../types'

// Les valeurs de Mode, cette fois à l'exécution : un type disparaît à la compilation
const MODES: Mode[] = ['initiale', 'apprentissage']

// valeur is Mode : si la fonction renvoie true, TypeScript sait que valeur est un Mode
function estMode(valeur: string | null): valeur is Mode {
  return MODES.some((mode) => mode === valeur)
}

// Seules valeurs de mode acceptées dans l'URL : n'importe qui peut taper ?mode=nimportequoi
function lireMode(valeur: string | null): Filtres['mode'] {
  return estMode(valeur) ? valeur : 'tous'
}

/**
 * Les filtres de la liste, rangés dans l'URL : /formations?q=toulouse&mode=apprentissage&publiees=oui.
 * Un filtre se partage par lien et survit au F5. Même forme que useState : [filtres, changerFiltres].
 */
export function useFiltresUrl() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Lecture : l'URL est la source de vérité, les filtres se calculent à chaque rendu (pas de useState)
  const filtres: Filtres = {
    texte: searchParams.get('q') ?? '',
    mode: lireMode(searchParams.get('mode')),
    publieesSeulement: searchParams.get('publiees') === 'oui',
  }

  // Écriture : une nouvelle URL, sans les valeurs par défaut (pas de ?q=&mode=tous)
  function changerFiltres(nouveaux: Filtres) {
    const params = new URLSearchParams()
    if (nouveaux.texte !== '') params.set('q', nouveaux.texte)
    if (nouveaux.mode !== 'tous') params.set('mode', nouveaux.mode)
    if (nouveaux.publieesSeulement) params.set('publiees', 'oui')
    // replace : chaque frappe remplace l'adresse au lieu d'ajouter une entrée à l'historique
    setSearchParams(params, { replace: true })
  }

  return [filtres, changerFiltres] as const
}
