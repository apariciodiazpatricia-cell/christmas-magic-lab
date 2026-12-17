import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

/* Self-hosted fonts (bundled by Vite, no external requests at runtime). */
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource-variable/inter'

import './styles/index.css'
import './styles/app.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
