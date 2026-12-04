#!/usr/bin/env bash
# Formateur : sur chaque branche, typecheck + lint + tests. Attendu : *-corrige tout vert, *-debut seuls les tests du TP échouent.
# Usage : outils/verifier-branches.sh [N …]   PREFIXE=essai- pour vérifier des branches d'essai
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
SOURCE=$(git rev-parse --abbrev-ref HEAD)
PREFIXE=${PREFIXE:-}
TPS=${*:-1 2 2b 3 4 4b 5 6 7 8}
for n in $TPS; do
  for b in "${PREFIXE}tp-$n-debut" $(git rev-parse -q --verify "${PREFIXE}tp-$n-milieu" >/dev/null && echo "${PREFIXE}tp-$n-milieu") "${PREFIXE}tp-$n-corrige" $(git rev-parse -q --verify "${PREFIXE}tp-$n-corrige-bonus" >/dev/null && echo "${PREFIXE}tp-$n-corrige-bonus"); do
    git checkout -q "$b"
    (cd fil-rouge && npx tsc -b >/dev/null && npx eslint src --max-warnings 0 >/dev/null) && compile=ok || compile=KO
    echecs=$(cd fil-rouge && npx vitest run --reporter=json 2>/dev/null | node -e '
      const r = JSON.parse(require("fs").readFileSync(0, "utf8"));
      const f = r.testResults.flatMap(t => t.assertionResults.filter(a => a.status !== "passed").map(() => t.name.match(/tp\d+b?/)[0]));
      const k = r.testResults.filter(t => t.status === "failed" && t.assertionResults.length === 0).map(t => (t.name.match(/tp\d+b?/)?.[0] ?? t.name) + "(chargement)");
      console.log([...new Set([...f, ...k])].join(",") || "aucun")')
    echo "$b  compile+lint=$compile  tests en échec: $echecs"
  done
done
git checkout -q "$SOURCE"
