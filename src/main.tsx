import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource/noto-serif-tamil/tamil-400.css'
import { App } from './App'
import './styles.css'
import './components/home.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
