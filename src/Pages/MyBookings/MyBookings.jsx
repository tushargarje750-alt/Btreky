import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { trekImages } from '../../data/images'
import { HiOutlineLocationMarker, HiOutlineClock, HiOutlineUsers } from 'react-icons/hi'
import './myBookings.scss'

const MyBookings = () => {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) { navigate('/'); return }

    fetch('/api/bookings/my', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => { setBookings(data.filter(b => b.trek)); setLoading(false) })
      .catch(() => setLoading(false))
  }, [token, navigate])

  const handleCancel = async (bookingId) => {
    await fetch(`/api/bookings/${bookingId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    setBookings(prev =>
      prev.map(b => b._id === bookingId ? { ...b, status: 'cancelled' } : b)
    )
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

      {bookings.length === 0 ? (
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
                    {new Date(booking.date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </span>
                  <span className="flex">
                    <HiOutlineUsers className="icon" />
                    {booking.people} {booking.people === 1 ? 'person' : 'people'}
                  </span>
                </div>

                <div className="bookingFooter">
                  <span className="total">Rs.{booking.totalAmount.toLocaleString()}</span>
                  {booking.status === 'confirmed' && (
                    <button
                      className="cancelBtn"
                      onClick={() => handleCancel(booking._id)}
                    >
                      Cancel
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
