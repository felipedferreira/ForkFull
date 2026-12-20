import { createRootRoute, createRoute, createRouter, Navigate, Outlet } from '@tanstack/react-router'
import { AuthLayout } from './auth/AuthLayout'
import { CreateStep } from './auth/steps/CreateStep'
import { FollowStep } from './auth/steps/FollowStep'
import { HandleStep } from './auth/steps/HandleStep'
import { IdentifyStep } from './auth/steps/IdentifyStep'
import { TroubleStep } from './auth/steps/TroubleStep'
import { SignInLayout } from './auth/SignInLayout'
import { SignUpLayout } from './auth/SignUpLayout'
import { Home } from './Home'

// Every page is a URL. The sign-in pages share one layout (AuthLayout).
// The sign-up pages share one more layout (SignUpLayout), which owns the
// sign-up form for all three steps.
const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: () => <Navigate to="/" replace />,
})

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home })

const authRoute = createRoute({ getParentRoute: () => rootRoute, id: 'auth', component: AuthLayout })

const signInLayoutRoute = createRoute({ getParentRoute: () => authRoute, id: 'sign-in-form', component: SignInLayout })
const signInRoute = createRoute({ getParentRoute: () => signInLayoutRoute, path: '/sign-in', component: IdentifyStep })
const troubleRoute = createRoute({ getParentRoute: () => authRoute, path: '/sign-in/trouble', component: TroubleStep })

const signUpRoute = createRoute({ getParentRoute: () => authRoute, id: 'sign-up', component: SignUpLayout })
const createRouteStep = createRoute({ getParentRoute: () => signUpRoute, path: '/sign-up', component: CreateStep })
const handleRoute = createRoute({ getParentRoute: () => signUpRoute, path: '/sign-up/username', component: HandleStep })
const followRoute = createRoute({ getParentRoute: () => signUpRoute, path: '/sign-up/feed', component: FollowStep })

const routeTree = rootRoute.addChildren([
  homeRoute,
  authRoute.addChildren([
    signInLayoutRoute.addChildren([signInRoute]),
    troubleRoute,
    signUpRoute.addChildren([createRouteStep, handleRoute, followRoute]),
  ]),
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
