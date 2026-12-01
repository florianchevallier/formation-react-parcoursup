import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Suspense } from 'react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ApiProvider } from '../api/ApiContext'
import { routes } from '../router'

/** Monte toute l'application (routes réelles) sur l'URL donnée. */
export function rendreApp(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const utils = render(
    <ApiProvider>
      <Suspense fallback={<p>Chargement…</p>}>
        <RouterProvider router={router} />
      </Suspense>
    </ApiProvider>,
  )
  return { ...utils, user: userEvent.setup(), router }
}
