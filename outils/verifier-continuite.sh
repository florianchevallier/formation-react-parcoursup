#!/usr/bin/env bash
# Formateur : l'appli se construit au fil des TP. Le corrigé du TP N doit être le point de départ du TP N+1,
# à l'exception des fichiers que le TP N+1 ajoute ou met en squelette. Affiche, pour chaque passage, les fichiers qui diffèrent.
# Usage : outils/verifier-continuite.sh   (PREFIXE=essai- pour des branches d'essai)
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
PREFIXE=${PREFIXE:-}
for n in 1 2 3 4 5 6 7; do
  echo "== ${PREFIXE}tp-$n-corrige → ${PREFIXE}tp-$((n + 1))-debut"
  git diff --name-status "${PREFIXE}tp-$n-corrige" "${PREFIXE}tp-$((n + 1))-debut" -- fil-rouge | grep -v -e 'fil-rouge/ENONCE.md' -e '\.png$' | sed 's/^/   /'
done
echo "== ${PREFIXE}tp-8-corrige → appli finale (main)"
git diff --name-status "${PREFIXE}tp-8-corrige" main -- fil-rouge | grep -v -e 'fil-rouge/ENONCE.md' -e '\.png$' | sed 's/^/   /'
