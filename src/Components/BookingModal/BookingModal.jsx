import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import './bookingModal.scss'

const BookingModal = ({ trek, onClose, onSuccess }) => {
  const { token } = useAuth()
  const [form, setForm] = useState({ date: '', people: 1 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalAmount = trek.fees * form.people

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ trekId: trek._id, date: form.date, people: form.people }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Booking failed')
      } else {
        onSuccess()
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bookingOverlay" onClick={onClose}>
      <div className="bookingModal" onClick={e => e.stopPropagation()}>
        <button className="closeBtn" onClick={onClose}>✕</button>

        <h2>Book Your Trek</h2>
        <p className="trekName">{trek.destTitle}</p>

        <form onSubmit={handleSubmit} className="bookingForm">
          <div className="formGroup">
            <label>Trek Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="formGroup">
            <label>Number of People</label>
            <input
              type="number"
              name="people"
              value={form.people}
              onChange={handleChange}
              min="1"
              max="20"
              required
            />
          </div>

          <div className="totalBox">
            <span>Total Amount</span>
            <strong>Rs.{totalAmount.toLocaleString()}</strong>
          </div>

          {error && <p className="bookingError">{error}</p>}

          <button type="submit" className="btn submitBtn" disabled={loading}>
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default BookingModal
