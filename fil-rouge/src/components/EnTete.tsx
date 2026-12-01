import { NavLink } from 'react-router'

export function EnTete() {
  return (
    <header>
      <nav aria-label="Navigation principale">
        <NavLink to="/" end>
          Accueil
        </NavLink>
        <NavLink to="/formations">Formations</NavLink>
      </nav>
    </header>
  )
}
