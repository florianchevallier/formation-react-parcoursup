// Le résultat d'un chargement : en cours, réussi ou en erreur (union discriminée : `statut` dit quel cas).
export type Etat<T> =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: T }
  | { statut: 'erreur'; erreur: Error }

/**
 * TODO TP4 (voir ENONCE.md) : lancer `charger` quand `cle` change, et renvoyer l'état du chargement.
 * - un useState pour le résultat, un useEffect qui appelle charger(signal) et range le résultat ;
 * - annuler la requête précédente : un AbortController créé dans l'effet, abort() dans son nettoyage ;
 * - le lint refuse un setState direct dans l'effet : voir l'indice de l'énoncé.
 * Bonus 1 : recharger() relance le chargement.
 */
export function useChargement<T>(cle: string, charger: (signal: AbortSignal) => Promise<T>): Etat<T> & { recharger: () => void } {
  void cle
  void charger
  return { statut: 'chargement', recharger: () => {} }
}
