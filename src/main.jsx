import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { pageLoaders } from './serviceRoutes'

const root = document.getElementById('root')
const path = window.location.pathname.replace(/\/$/, '') || '/'
const loadPage = pageLoaders[path]

if (root.dataset.prerendered === 'page' && Object.hasOwn(pageLoaders, path)) {
  // Keep real content visible while its own route chunk loads.
  loadPage().then(({ default: InitialPage }) => {
    hydrateRoot(root, <StrictMode><App initialPath={path} InitialPage={InitialPage} /></StrictMode>)
  }).catch(error => {
    // Preserve readable HTML and ordinary links if hydration cannot start.
    console.error('Page hydration could not start', error)
  })
} else {
  createRoot(root).render(<StrictMode><App /></StrictMode>)
}
