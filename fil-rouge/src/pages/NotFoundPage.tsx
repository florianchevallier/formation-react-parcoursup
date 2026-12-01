import { Link, useLocation } from 'react-router'

export default function NotFoundPage() {
  // Bonus TP3 : useLocation donne l'URL demandée
  const { pathname } = useLocation()
  return (
    <section>
      <h1>Page introuvable</h1>
      <p>Aucune page à l’adresse {pathname}.</p>
      <Link to="/">Retour à l'accueil</Link>
    </section>
  )
}
