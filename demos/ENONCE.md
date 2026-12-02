# TP de reprise · Une horloge à deux vitesses

Lancez `npm run demos` depuis la racine du dépôt. Ouvrez [l’horloge](http://localhost:5174/#d05-effet-nettoyage). Les boutons changent la cadence affichée. L’heure reste figée.

Dans `demos/src/demos/d05-effet-nettoyage.tsx`, complétez la fonction `Horloge`.

1. Récupérez `setHeure` et ajoutez un effet qui programme un intervalle. À chaque top, affichez `top` dans la console et actualisez l’heure avec `new Date()`.
2. Cliquez sur « 3 secondes », puis sur « 1 seconde ». Quelle valeur doit relancer l’effet ? Que doit devenir l’ancien intervalle ?
3. Cliquez sur « Démonter l’horloge ». La console doit rester silencieuse. Remontez l’horloge et vérifiez qu’elle repart à un seul top par seconde.

Dans un deuxième terminal, lancez `npm test -w demos -- horloge --watch`. Les trois tests vérifient le démarrage, le changement de cadence et le démontage.

Pour comparer votre fichier avec le corrigé en gardant votre travail ouvert :

```bash
git diff origin/tp-horloge-corrige -- demos/src/demos/d05-effet-nettoyage.tsx
```
