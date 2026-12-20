import { createRootRoute, createRoute, createRouter, Navigate, Outlet } from '@tanstack/react-router'
import { AuthLayout } from './auth/AuthLayout'
import { CreateStep } from './auth/steps/CreateStep'
import { FollowStep } from './auth/steps/FollowStep'
import { HandleStep } from './auth/steps/HandleStep'
import { IdentifyStep } from './auth/steps/IdentifyStep'
import { TroubleStep } from './auth/steps/TroubleStep'
import { Home } from './Home'

// Every page is a URL. The sign-in pages share one layout (AuthLayout),
// which keeps the sign-up details between steps.
const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: () => <Navigate to="/" replace />,
})

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home })

const authRoute = createRoute({ getParentRoute: () => rootRoute, id: 'auth', component: AuthLayout })

const signInRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-in', component: IdentifyStep })
const troubleRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-in/trouble', component: TroubleStep })
const createRouteStep = createRoute({ getParentRoute: () => authRoute, path: '/sign-up', component: CreateStep })
const handleRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-up/username', component: HandleStep })
const followRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-up/feed', component: FollowStep })

const routeTree = rootRoute.addChildren([
  homeRoute,
  authRoute.addChildren([signInRoute, troubleRoute, createRouteStep, handleRoute, followRoute]),
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
