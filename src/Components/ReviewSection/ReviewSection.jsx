import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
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

const ReviewSection = ({ trekId }) => {
  const { user, token } = useAuth()
  const [data, setData] = useState({ reviews: [], averageRating: null, totalReviews: 0 })
  const [form, setForm] = useState({ rating: 0, comment: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const fetchReviews = () => {
    fetch(`/api/reviews/trek/${trekId}`)
      .then(res => res.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchReviews() }, [trekId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.rating === 0) { setError('Please select a star rating'); return }
    setError('')
    setSubmitting(true)

    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ trekId, rating: form.rating, comment: form.comment }),
    })
    const resData = await res.json()

    if (!res.ok) {
      setError(resData.message)
    } else {
      setSuccess(true)
      setForm({ rating: 0, comment: '' })
      fetchReviews()
    }
    setSubmitting(false)
  }

  const handleDelete = async (reviewId) => {
    await fetch(`/api/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    fetchReviews()
    setSuccess(false)
  }

  const alreadyReviewed = data.reviews.some(r => r.user._id === user?.id)

  return (
    <div className="reviewSection">
      <div className="reviewHeader">
        <h2>Reviews</h2>
        {data.averageRating && (
          <div className="avgRating">
            <Stars value={Math.round(data.averageRating)} />
            <span className="avgNum">{data.averageRating}</span>
            <span className="totalNum">({data.totalReviews} reviews)</span>
          </div>
        )}
      </div>

      {user && !alreadyReviewed && !success && (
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

      {!user && (
        <p className="loginPrompt">Login to leave a review.</p>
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
                  <div className="avatar">{review.user.name[0].toUpperCase()}</div>
                  <div>
                    <strong>{review.user.name}</strong>
                    <span className="reviewDate">
                      {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div className="reviewRight">
                  <Stars value={review.rating} />
                  {user?.id === review.user._id && (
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
