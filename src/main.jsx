import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { serviceLoaders } from './serviceRoutes'

const root = document.getElementById('root')
const path = window.location.pathname.replace(/\/$/, '') || '/'
const loadService = serviceLoaders[path]

if (root.dataset.prerendered === 'service' && Object.hasOwn(serviceLoaders, path)) {
  // Keep real content visible while its own route chunk loads.
  loadService().then(({ default: InitialService }) => {
    hydrateRoot(root, <StrictMode><App initialServicePath={path} InitialService={InitialService} /></StrictMode>)
  }).catch(error => {
    // Preserve readable HTML and ordinary links if hydration cannot start.
    console.error('Service page hydration could not start', error)
  })
} else {
  createRoot(root).render(<StrictMode><App /></StrictMode>)
}
