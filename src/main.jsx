import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles.css'
import App from './App'
import { MODE } from './lib/router'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Production pages are prerendered (static HTML per route) and hydrated; the preview build renders client-side.
if (MODE === 'history' && root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
