import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  try { navigator.serviceWorker.register('/sw.js').catch(() => {}) } catch { /* ambiente sem service worker */ }
}
