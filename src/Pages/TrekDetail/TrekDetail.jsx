import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { HiOutlineLocationMarker, HiArrowLeft } from 'react-icons/hi'
import { trekImages } from '../../data/images'
import { useAuth } from '../../context/AuthContext'
import { request } from '../../api'
import BookingModal from '../../Components/BookingModal/BookingModal'
import ReviewSection from '../../Components/ReviewSection/ReviewSection'
import PackingList from '../../Components/PackingList/PackingList'
import './trekDetail.scss'

const TrekDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, openAuth } = useAuth()
  const [trek, setTrek] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showBooking, setShowBooking] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    request(`/api/treks/${id}`)
      .then(({ ok, data }) => {
        if (!ok || !data) throw new Error('Trek not found')
        if (!cancelled) setTrek(data)
      })
      .catch(err => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  const handleBookClick = () => {
    if (!user) {
      openAuth('Log in or sign up to book this trek.')
    } else {
      setShowBooking(true)
    }
  }

  if (loading) {
    return <div className="trekDetail container section"><p className="loadingText">Loading trek details...</p></div>
  }

  if (error || !trek) {
    return (
      <div className="trekDetail container section">
        <div className="notFound">
          <h2>Trek not found.</h2>
          <button className="btn" onClick={() => navigate('/')}>Back to Home</button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="trekDetail container section">
        <button className="backBtn flex" onClick={() => navigate(-1)}>
          <HiArrowLeft className="icon" /> Back
        </button>

        <div className="trekHero">
          <img src={trekImages[trek.imgKey]} alt={trek.destTitle} />
        </div>

        <div className="trekBody">
          <div className="trekHeader">
            <h1>{trek.destTitle}</h1>
            <div className="locationRow flex">
              <span
                className="location flex mapsLink"
                title="View on Google Maps"
                onClick={() => window.open(`https://www.google.com/maps?q=${trek.coordinates.lat},${trek.coordinates.lng}`, '_blank')}
              >
                <HiOutlineLocationMarker className="icon" />
                <span>{trek.location}</span>
              </span>
              <a
                className="mapsBtn"
                href={`https://www.google.com/maps?q=${trek.coordinates.lat},${trek.coordinates.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                📍 View on Google Maps
              </a>
            </div>
          </div>

          <div className="trekMeta grid">
            <div className="metaCard">
              <span className="label">Difficulty</span>
              <span className="value grade">{trek.grade}</span>
            </div>
            <div className="metaCard">
              <span className="label">Duration</span>
              <span className="value">{trek.duration}</span>
            </div>
            <div className="metaCard">
              <span className="label">Max Altitude</span>
              <span className="value">{trek.maxAltitude}</span>
            </div>
            <div className="metaCard">
              <span className="label">Best Season</span>
              <span className="value">{trek.bestSeason}</span>
            </div>
            <div className="metaCard">
              <span className="label">Price / Person</span>
              <span className="value price">{trek.feesDisplay}</span>
            </div>
          </div>

          <div className="trekDescription">
            <h2>About This Trek</h2>
            <p>{trek.description}</p>
          </div>

          <div className="trekHighlights">
            <h2>Highlights</h2>
            <ul>
              {trek.highlights.map((highlight, i) => (
                <li key={i}>{highlight}</li>
              ))}
            </ul>
          </div>

          <PackingList trek={trek} />

          {bookingSuccess ? (
            <div className="successBox">
              <p>Booking confirmed! View it in <button className="linkBtn" onClick={() => navigate('/my-bookings')}>My Bookings</button>.</p>
            </div>
          ) : (
            <button className="btn bookBtn" onClick={handleBookClick}>
              {user ? 'Book This Trek' : 'Login to Book'}
            </button>
          )}

          <ReviewSection trekId={trek._id} bookingVersion={bookingSuccess} />
        </div>
      </div>

      {showBooking && (
        <BookingModal
          trek={trek}
          onClose={() => setShowBooking(false)}
          onSuccess={() => { setShowBooking(false); setBookingSuccess(true) }}
        />
      )}
    </>
  )
}

export default TrekDetail
