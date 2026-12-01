import type { AuthProviderProps } from 'react-oidc-context'

// Keycloak de formation : voir ../keycloak (docker compose up)
export const oidcConfig: AuthProviderProps = {
  authority: import.meta.env.VITE_OIDC_AUTHORITY ?? 'http://localhost:8080/realms/formation',
  client_id: 'fil-rouge',
  redirect_uri: `${window.location.origin}/`,
  post_logout_redirect_uri: `${window.location.origin}/`,
  scope: 'openid profile',
  // Flux Authorization Code + PKCE : oidc-client-ts génère le code_verifier avec crypto.subtle
  // (disponible sur https:// et http://localhost seulement, d'où le polyfill de votre projet en HTTP).
}
