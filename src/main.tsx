import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { business } from './config/business'
import App from './App'
import './styles/site.css'
import './styles/shop.css'

for (const [key, value] of Object.entries(business.palette))
  document.documentElement.style.setProperty('--' + key, value)
createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
