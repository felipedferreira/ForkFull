import './index.css'
import './theme/radix.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App.tsx'

// Never downloaded in production: the build drops this import.
const DevTools = import.meta.env.DEV ? lazy(() => import('./DevTools.tsx')) : null

const root = document.createElement('div')
document.body.append(root)

createRoot(root).render(
  <StrictMode>
    <App />
    {DevTools ? (
      <Suspense>
        <DevTools />
      </Suspense>
    ) : null}
  </StrictMode>,
)
