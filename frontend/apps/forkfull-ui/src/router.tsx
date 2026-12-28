import { createRootRoute, createRoute, createRouter, Navigate, Outlet } from '@tanstack/react-router'

import { AuthLayout } from './auth/AuthLayout'
import { LogInPage } from './auth/pages/LogInPage'
import { SignUpPage } from './auth/pages/SignUpPage'
import { TroublePage } from './auth/pages/TroublePage'
import { WelcomePage } from './auth/pages/WelcomePage'
import { Home } from './Home'

// Every page is a URL. The account pages share one layout (AuthLayout).
// A new top-level address must also be added to auth/reservedHandles.ts.
const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: () => <Navigate to="/" replace />,
})

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home })

const authRoute = createRoute({ getParentRoute: () => rootRoute, id: 'auth', component: AuthLayout })
const signInRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-in', component: LogInPage })
const troubleRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-in/trouble', component: TroublePage })
const signUpRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-up', component: SignUpPage })
const welcomeRoute = createRoute({ getParentRoute: () => authRoute, path: '/welcome', component: WelcomePage })

const routeTree = rootRoute.addChildren([
  homeRoute,
  authRoute.addChildren([signInRoute, troubleRoute, signUpRoute, welcomeRoute]),
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
