import { Link } from 'react-router'

export default function NotFoundPage() {
  // Bonus TP3 : rappeler l'adresse demandée, avec useLocation()
  return (
    <section>
      <h1>Page introuvable</h1>
      <Link to="/">Retour à l'accueil</Link>
    </section>
  )
}
