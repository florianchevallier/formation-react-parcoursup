import { useState } from 'react'
import type { Filtres } from '../components/filtrer'

/**
 * Les filtres de la liste, rangés dans l'URL : /formations?q=toulouse&mode=apprentissage&publiees=oui.
 * Même forme que useState : [filtres, changerFiltres].
 */
// TODO TP4b (voir ENONCE.md) : remplacer ce useState par l'URL, avec useSearchParams() (de 'react-router')
// - lecture, à chaque rendu : texte = le paramètre q (ou ''), mode = le paramètre mode s'il vaut 'initiale'
//   ou 'apprentissage' (sinon 'tous'), publieesSeulement = le paramètre publiees vaut 'oui'
// - écriture : changerFiltres(nouveaux) construit un new URLSearchParams() avec seulement les filtres actifs,
//   puis appelle setSearchParams(params, { replace: true })
export function useFiltresUrl() {
  return useState<Filtres>({ texte: '', mode: 'tous', publieesSeulement: false })
}
