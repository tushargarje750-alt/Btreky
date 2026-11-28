import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { errorMessage, todayLocal } from '../../api'
import './bookingModal.scss'

const BookingModal = ({ trek, onClose, onSuccess }) => {
  const { authFetch } = useAuth()
  const [form, setForm] = useState({ date: '', people: 1 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const people = Number.parseInt(form.people, 10)
  const validPeople = Number.isInteger(people) && people >= 1 && people <= 20
  const totalAmount = validPeople ? trek.fees * people : 0

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validPeople) {
      setError('Number of people must be from 1 to 20')
      return
    }
    setError('')
    setLoading(true)

    try {
      const { ok, status, data } = await authFetch('/api/bookings', {
        method: 'POST',
        body: { trekId: trek._id, date: form.date, people },
      })

      if (ok) {
        onSuccess()
      } else if (status === 401) {
        onClose()
      } else {
        setError(errorMessage(data, 'Booking failed'))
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
              min={todayLocal()}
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
              step="1"
              required
            />
          </div>

          <div className="totalBox">
            <span>Total Amount</span>
            <strong>Rs.{totalAmount.toLocaleString('en-IN')}</strong>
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
