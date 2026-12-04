import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Suspense } from 'react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from '../router'

/** Monte toute l'application (routes réelles) sur l'URL donnée. */
export function rendreApp(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const utils = render(
    <Suspense fallback={<p>Chargement…</p>}>
      <RouterProvider router={router} />
    </Suspense>,
  )
  return { ...utils, user: userEvent.setup(), router }
}
