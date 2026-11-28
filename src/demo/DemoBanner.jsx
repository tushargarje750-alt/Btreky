import { useState } from 'react'
import { resetDemoData } from './demoApi'
import './demoBanner.css'

const DemoBanner = () => {
  const [open, setOpen] = useState(true)

  const reset = () => {
    if (!window.confirm('Reset the demo? Your demo bookings, reviews, accounts and trek edits will be cleared.')) return
    resetDemoData()
    try {
      localStorage.removeItem('btreky_user')
      localStorage.removeItem('btreky_token')
    } catch {
      // nothing stored
    }
    window.location.hash = '#/'
    window.location.reload()
  }

  if (!open) {
    return (
      <button type="button" className="demoPill" onClick={() => setOpen(true)}>
        Demo
      </button>
    )
  }

  return (
    <div className="demoBanner" role="note">
      <span className="demoTag">Live demo</span>
      <span className="demoText">
        Runs entirely in your browser: bookings and reviews are saved only on this device.
        AI answers were generated ahead of time with Groq.
      </span>
      <span className="demoActions">
        <a href="https://github.com/tushargarje750-alt/Btreky" target="_blank" rel="noreferrer">Source</a>
        <button type="button" onClick={reset}>Reset demo</button>
        <button type="button" onClick={() => setOpen(false)} aria-label="Hide demo notice">✕</button>
      </span>
    </div>
  )
}

export default DemoBanner
