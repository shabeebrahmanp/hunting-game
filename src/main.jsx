import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Set a unique player ID if not already set
if (!localStorage.getItem('playerId')) {
  localStorage.setItem('playerId', 'player_' + Date.now());
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
