import { NavLink } from 'react-router'
import { useEnLigne } from '../hooks/useEnLigne'

export function EnTete() {
  const enLigne = useEnLigne()

  return (
    <header>
      <nav aria-label="Navigation principale">
        <NavLink to="/" end>
          Accueil
        </NavLink>
        <NavLink to="/formations">Formations</NavLink>
      </nav>
      {!enLigne && <p role="status">Hors ligne : les modifications ne seront pas enregistrées.</p>}
    </header>
  )
}
