import { Theme } from '@radix-ui/themes'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, type RouteComponent, RouterProvider } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { AuthLayout } from '../auth/AuthLayout'
import { SessionContext, type SessionValue } from '../session'

// jsdom has no matchMedia, scrollTo or ResizeObserver. The theme, the page-change focus rule
// and Radix call them.
export function stubBrowserApis(): void {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
  }
  window.scrollTo = () => {}
  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

// A signed-out session whose actions are spies, so a test can check what the page asked for.
export function fakeSession(overrides: Partial<SessionValue> = {}): SessionValue {
  return {
    user: null,
    completeSignIn: vi.fn(),
    startWelcome: vi.fn(),
    finishWelcome: vi.fn(),
    signOut: vi.fn(),
    ...overrides,
  }
}

// Renders one account page at its own address, inside the same layout the app uses.
// Resolves once the page's heading is on screen.
export async function renderAccountPage(
  path: '/sign-in' | '/sign-up' | '/welcome',
  page: RouteComponent,
  session: SessionValue = fakeSession(),
): Promise<SessionValue> {
  stubBrowserApis()
  const rootRoute = createRootRoute({ component: Outlet })
  const authRoute = createRoute({ getParentRoute: () => rootRoute, id: 'auth', component: AuthLayout })
  const pageRoute = createRoute({ getParentRoute: () => authRoute, path, component: page })
  const router = createRouter({
    routeTree: rootRoute.addChildren([authRoute.addChildren([pageRoute])]),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  render(
    <Theme>
      <SessionContext.Provider value={session}>
        <RouterProvider router={router} />
      </SessionContext.Provider>
    </Theme>,
  )
  await screen.findByRole('heading', { level: 1 })
  return session
}
