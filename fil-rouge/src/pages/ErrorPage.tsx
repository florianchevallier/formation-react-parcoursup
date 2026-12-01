import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

// errorElement de la route racine : attrape les erreurs de rendu (et de loader) de toutes les pages enfants.
export default function ErrorPage() {
  const erreur = useRouteError()

  // L'erreur peut être une réponse HTTP du routeur (404…), une Error JavaScript, ou n'importe quoi d'autre
  let message = 'Erreur inconnue'
  if (isRouteErrorResponse(erreur)) message = `${erreur.status} ${erreur.statusText}`
  else if (erreur instanceof Error) message = erreur.message

  return (
    <section role="alert">
      <h1>Oups, une erreur est survenue</h1>
      <p>{message}</p>
      <Link to="/">Retour à l'accueil</Link>
    </section>
  )
}
