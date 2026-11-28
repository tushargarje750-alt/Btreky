import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { request, errorMessage } from '../../api'
import './reviewSection.scss'

const Stars = ({ value, onClick, interactive = false }) => (
  <div className={`stars ${interactive ? 'interactive' : ''}`}>
    {[1, 2, 3, 4, 5].map(star => (
      <span
        key={star}
        className={star <= value ? 'star filled' : 'star'}
        onClick={() => interactive && onClick(star)}
      >
        ★
      </span>
    ))}
  </div>
)

const ReviewSection = ({ trekId, bookingVersion }) => {
  const { user, authFetch, openAuth } = useAuth()
  const [data, setData] = useState({ reviews: [], averageRating: null, totalReviews: 0 })
  const [form, setForm] = useState({ rating: 0, comment: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [hasBooked, setHasBooked] = useState(false)

  const fetchReviews = useCallback(async () => {
    try {
      const { ok, data: d } = await request(`/api/reviews/trek/${trekId}`)
      if (ok && d && Array.isArray(d.reviews)) setData(d)
    } catch {
      // keep whatever we already show
    } finally {
      setLoading(false)
    }
  }, [trekId])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  // Only travellers with a booking for this trek can review it.
  useEffect(() => {
    if (!user) { setHasBooked(false); return }
    let cancelled = false
    authFetch('/api/bookings/my')
      .then(({ ok, data: bookings }) => {
        if (cancelled || !ok || !Array.isArray(bookings)) return
        setHasBooked(bookings.some(b => b.trek?._id === trekId && b.status === 'confirmed'))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user, trekId, authFetch, bookingVersion])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.rating === 0) { setError('Please select a star rating'); return }
    setError('')
    setSubmitting(true)

    try {
      const { ok, data: resData } = await authFetch('/api/reviews', {
        method: 'POST',
        body: { trekId, rating: form.rating, comment: form.comment },
      })

      if (!ok) {
        setError(errorMessage(resData, 'Could not post your review'))
      } else {
        setSuccess(true)
        setForm({ rating: 0, comment: '' })
        fetchReviews()
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete your review?')) return
    try {
      const { ok, data: resData } = await authFetch(`/api/reviews/${reviewId}`, { method: 'DELETE' })
      if (!ok) {
        setError(errorMessage(resData, 'Could not delete your review'))
        return
      }
      setSuccess(false)
      fetchReviews()
    } catch {
      setError('Could not connect to server')
    }
  }

  const alreadyReviewed = data.reviews.some(r => r.user?._id === user?.id)

  return (
    <div className="reviewSection">
      <div className="reviewHeader">
        <h2>Reviews</h2>
        {data.averageRating && (
          <div className="avgRating">
            <Stars value={Math.round(data.averageRating)} />
            <span className="avgNum">{data.averageRating}</span>
            <span className="totalNum">({data.totalReviews} {data.totalReviews === 1 ? 'review' : 'reviews'})</span>
          </div>
        )}
      </div>

      {user && hasBooked && !alreadyReviewed && !success && (
        <form className="reviewForm" onSubmit={handleSubmit}>
          <h3>Leave a Review</h3>
          <div className="ratingPicker">
            <span>Your Rating:</span>
            <Stars value={form.rating} onClick={v => setForm(p => ({ ...p, rating: v }))} interactive />
          </div>
          <textarea
            placeholder="Share your experience on this trek..."
            value={form.comment}
            onChange={e => setForm(p => ({ ...p, comment: e.target.value }))}
            required
            maxLength={500}
            rows={4}
          />
          {error && <p className="reviewError">{error}</p>}
          <button type="submit" className="btn submitBtn" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

      {error && !(user && hasBooked && !alreadyReviewed && !success) && (
        <p className="reviewError">{error}</p>
      )}

      {user && !hasBooked && !alreadyReviewed && (
        <p className="loginPrompt">Book this trek to leave a review.</p>
      )}

      {!user && (
        <p className="loginPrompt">
          <button type="button" className="linkBtn" onClick={() => openAuth('Log in to leave a review.')}>
            Log in
          </button>{' '}
          to leave a review.
        </p>
      )}

      {loading ? (
        <p className="loadingText">Loading reviews...</p>
      ) : data.reviews.length === 0 ? (
        <p className="noReviews">No reviews yet. Be the first!</p>
      ) : (
        <div className="reviewList">
          {data.reviews.map(review => (
            <div key={review._id} className="reviewCard">
              <div className="reviewTop">
                <div className="reviewer">
                  <div className="avatar">{(review.user?.name || '?')[0].toUpperCase()}</div>
                  <div>
                    <strong>{review.user?.name || 'Former user'}</strong>
                    <span className="reviewDate">
                      {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div className="reviewRight">
                  <Stars value={review.rating} />
                  {user && user.id === review.user?._id && (
                    <button className="deleteBtn" onClick={() => handleDelete(review._id)}>Delete</button>
                  )}
                </div>
              </div>
              <p className="reviewComment">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ReviewSection
