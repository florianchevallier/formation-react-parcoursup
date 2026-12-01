# Keycloak de formation

Mode développement, base H2 dans le conteneur, mots de passe triviaux : **uniquement pour la formation**.

```bash
docker compose up        # http://localhost:8080, prêt en une quinzaine de secondes
docker compose down      # supprime le conteneur : au prochain up, retour au realm d'origine
```

Un Ctrl+C arrête le conteneur sans le supprimer : au `docker compose up` suivant, les changements faits dans la console d'admin sont toujours là.

| Élément | Valeur |
|---|---|
| Realm | `formation` (importé depuis `realm-formation.json` au premier démarrage ; un realm déjà présent n'est pas réimporté) |
| Client | `fil-rouge` : public, Authorization Code + PKCE S256, retours vers `http://localhost:5173/*` et `http://localhost:5174/*` |
| Rôles | `lecteur`, `gestionnaire` |
| Utilisateurs | `lecteur` / `lecteur`, `gestionnaire` / `gestionnaire` |
| Jeton d'accès | 120 s (pour voir le renouvellement silencieux) |
| Console d'admin | http://localhost:8080, `admin` / `admin` |

Vérifier que le realm répond :

```bash
curl -s http://localhost:8080/realms/formation/.well-known/openid-configuration
```

## Plan B sans réseau

À préparer **avant** la formation, sur une machine connectée :

```bash
docker pull --platform linux/amd64 quay.io/keycloak/keycloak:26.8.2
docker save --platform linux/amd64 quay.io/keycloak/keycloak:26.8.2 -o keycloak-26.8.2.tar   # ~ 265 Mo, sur clé USB ; amd64 pour les postes Parcoursup, même depuis un Mac ARM
```

Sur le poste sans accès à quay.io :

```bash
docker load -i keycloak-26.8.2.tar
docker compose up
```

Pour npm : `npm ci` une première fois avec réseau remplit le cache ; ensuite `npm ci --offline` réinstalle depuis le cache. En dernier recours, copier le dossier `node_modules` (même OS).
