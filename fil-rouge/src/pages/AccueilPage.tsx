import { Link } from 'react-router'

export default function AccueilPage() {
  return (
    <section>
      <h1>Back-office des formations</h1>
      <p>Consultez le catalogue, puis modifiez une formation si votre rôle le permet.</p>
      <Link to="/formations">Voir les formations</Link>
    </section>
  )
}
