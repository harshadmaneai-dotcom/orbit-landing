import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../style.css'
import { Landing } from './landing'

// The public site on its own: no router, no Supabase client, no app shell.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
)
