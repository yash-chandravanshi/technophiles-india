import { createRoot } from 'react-dom/client'
import { Studio } from 'sanity'
import config from './sanity.config'

const missing = !import.meta.env.VITE_SANITY_PROJECT_ID

createRoot(document.getElementById('sanity')).render(
  missing ? (
    <div style={{ font: '16px/1.6 system-ui, sans-serif', padding: '3rem', maxWidth: '44rem', margin: '0 auto' }}>
      <h1 style={{ font: '600 1.5rem/1.2 system-ui, sans-serif' }}>Admin is not connected yet</h1>
      <p style={{ color: '#555' }}>
        Set <code>VITE_SANITY_PROJECT_ID</code> in the site&rsquo;s environment variables and rebuild.
        The steps are in <code>ADMIN-SETUP.md</code>.
      </p>
    </div>
  ) : (
    <Studio config={config} />
  ),
)
