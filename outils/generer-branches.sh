#!/usr/bin/env bash
# Formateur : fabrique les branches tp-N-debut / tp-N-corrige à partir de la branche courante (l'appli finale)
# et de la description de chaque TP rangée dans .tp/tpN/ :
#   fichiers.txt  les fichiers de fil-rouge/src présents à ce TP (un chemin par ligne, relatif à fil-rouge/ ; # = commentaire).
#                 Les autres fichiers de fil-rouge/src sont retirés. Le reste du dépôt est gardé tel quel.
#   debut/        fichiers dont le contenu au début du TP diffère de l'appli finale (arborescence depuis la racine du dépôt).
#   corrige/      idem pour le corrigé du TP.
#   milieu/       facultatif : une étape entre les deux (branche tp-N-milieu).
#   sans-bonus/   facultatif : posé par-dessus corrige/ pour tp-N-corrige (le TP seul) ; corrige/ seul donne alors tp-N-corrige-bonus.
#   sans-bonus.retirer  facultatif : fichiers retirés de tp-N-corrige (les tests des bonus, pour que tout y soit vert).
#   ENONCE.md, *.png : copiés dans fil-rouge/.
# Usage : outils/generer-branches.sh [N …]          (défaut : les 8 TP et les bonus 2b, 4b)
#         PREFIXE=essai- outils/generer-branches.sh 3   → branches essai-tp-3-debut / essai-tp-3-corrige
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain)" ] || { echo "Arbre de travail non propre : committez d'abord." >&2; exit 1; }
SOURCE=$(git rev-parse --abbrev-ref HEAD)
PREFIXE=${PREFIXE:-}
TPS=${*:-1 2 2b 3 4 4b 5 6 7 8}

construire() { # n, nom de la branche (debut | milieu | corrige | corrige-bonus), message du commit, dossiers de .tp/tpN/ à poser dans l'ordre
  local n=$1 variante=$2 message=$3 branche="${PREFIXE}tp-$1-$2" dossier=".tp/tp$1" couche
  shift 3
  git checkout -q -B "$branche" "$SOURCE"
  local garder
  garder=$(grep -v -e '^#' -e '^[[:space:]]*$' "$dossier/fichiers.txt" | sed 's#^#fil-rouge/#')
  { git ls-files fil-rouge/src | grep -vxF -f <(printf '%s\n' "$garder") || true; } | xargs -r git rm -q --
  for couche in "$@"; do if [ -d "$dossier/$couche" ]; then cp -R "$dossier/$couche/." .; fi; done
  # couche.retirer : fichiers (chemins depuis la racine) que cette variante retire, par exemple les tests des bonus
  for couche in "$@"; do if [ -f "$dossier/$couche.retirer" ]; then grep -v -e '^#' -e '^[[:space:]]*$' "$dossier/$couche.retirer" | xargs -r git rm -q --; fi; done
  cp "$dossier/ENONCE.md" fil-rouge/ENONCE.md
  find "$dossier" -maxdepth 1 -name '*.png' -exec cp {} fil-rouge/ \;
  git rm -rq .tp outils
  git add -A
  git commit -qm "$message"
  echo "✓ $branche"
}

for n in $TPS; do
  construire "$n" debut "TP$n · point de départ" debut
  # Étape intermédiaire facultative (TP5 : les fetch écrits à la main, avant de les factoriser)
  if git cat-file -e "$SOURCE:.tp/tp$n/milieu" 2>/dev/null; then construire "$n" milieu "TP$n · étape du milieu" milieu; fi
  if git cat-file -e "$SOURCE:.tp/tp$n/sans-bonus" 2>/dev/null; then
    construire "$n" corrige "TP$n · corrigé (sans les bonus)" corrige sans-bonus
    construire "$n" corrige-bonus "TP$n · corrigé avec les bonus" corrige
  else
    construire "$n" corrige "TP$n · corrigé" corrige
  fi
done
git checkout -q "$SOURCE"
