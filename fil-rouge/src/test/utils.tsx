import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from '../router'

/** Monte toute l'application (routes réelles) sur l'URL donnée. */
export function rendreApp(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const utils = render(<RouterProvider router={router} />)
  return { ...utils, user: userEvent.setup(), router }
}
