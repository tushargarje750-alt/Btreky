import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { trekImages } from '../../data/images'
import { errorMessage, formatTrekDate, todayLocal } from '../../api'
import { IS_DEMO, demoAsset } from '../../demo/config'
import { HiOutlineLocationMarker, HiOutlineClock, HiOutlineUsers } from 'react-icons/hi'
import './myBookings.scss'

const isUpcoming = booking => booking.date.slice(0, 10) >= todayLocal()

const MyBookings = () => {
  const { token, user, authFetch, openAuth } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  useEffect(() => {
    if (!token) {
      openAuth('Log in to see your bookings.')
      navigate('/')
      return
    }

    let cancelled = false
    authFetch('/api/bookings/my')
      .then(({ ok, data }) => {
        if (cancelled) return
        if (ok && Array.isArray(data)) {
          // Bookings whose trek was deleted have no trek to show.
          setBookings(data.filter(b => b.trek))
        } else {
          setError(errorMessage(data, 'Could not load your bookings'))
        }
      })
      .catch(() => { if (!cancelled) setError('Could not connect to server') })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [token, authFetch, openAuth, navigate])

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return
    setError('')
    setCancellingId(bookingId)
    try {
      const { ok, data } = await authFetch(`/api/bookings/${bookingId}`, { method: 'DELETE' })
      if (ok) {
        setBookings(prev =>
          prev.map(b => b._id === bookingId ? { ...b, status: 'cancelled' } : b)
        )
      } else {
        setError(errorMessage(data, 'Could not cancel this booking'))
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setCancellingId(null)
    }
  }

  if (loading) {
    return (
      <div className="myBookings container section">
        <p>Loading your bookings...</p>
      </div>
    )
  }

  return (
    <div className="myBookings container section">
      <div className="pageHeader">
        <h1>My Bookings</h1>
        <p>Welcome back, <strong>{user?.name}</strong></p>
      </div>

      {error && <p className="bookingsError">{error}</p>}

      {IS_DEMO && (
        <div className="demoEmails">
          <p>
            BTreky emails a reminder 2 days and 12 hours before each booked trek. The demo can't send
            email, but here is what travellers receive:
          </p>
          <a href={demoAsset('demo-emails/reminder-2days.html')} target="_blank" rel="noreferrer">2-day reminder</a>
          <a href={demoAsset('demo-emails/reminder-12hours.html')} target="_blank" rel="noreferrer">12-hour reminder</a>
        </div>
      )}

      {bookings.length === 0 && !error ? (
        <div className="emptyState">
          <p>You have no bookings yet.</p>
          <button className="btn" onClick={() => navigate('/')}>
            Explore Treks
          </button>
        </div>
      ) : (
        <div className="bookingsList">
          {bookings.map(booking => (
            <div key={booking._id} className={`bookingCard ${booking.status === 'cancelled' ? 'cancelled' : ''}`}>
              <div className="bookingImg">
                <img src={trekImages[booking.trek.imgKey]} alt={booking.trek.destTitle} />
                <span className={`statusBadge ${booking.status}`}>{booking.status}</span>
              </div>

              <div className="bookingInfo">
                <h3>{booking.trek.destTitle}</h3>
                <span className="location flex">
                  <HiOutlineLocationMarker className="icon" />
                  {booking.trek.location}
                </span>

                <div className="bookingMeta">
                  <span className="flex">
                    <HiOutlineClock className="icon" />
                    {formatTrekDate(booking.date)}
                  </span>
                  <span className="flex">
                    <HiOutlineUsers className="icon" />
                    {booking.people} {booking.people === 1 ? 'person' : 'people'}
                  </span>
                </div>

                <div className="bookingFooter">
                  <span className="total">Rs.{booking.totalAmount.toLocaleString('en-IN')}</span>
                  {booking.status === 'confirmed' && isUpcoming(booking) && (
                    <button
                      className="cancelBtn"
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancellingId === booking._id}
                    >
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyBookings
