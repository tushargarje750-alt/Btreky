import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './main.scss'
import { HiOutlineLocationMarker, HiOutlineClipboardCheck } from "react-icons/hi"
import { trekImages } from '../../data/images'
import { request } from '../../api'

const Main = ({ filters }) => {
  const [treks, setTreks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.query) params.append('query', filters.query)
    if (filters.maxPrice < 25000) params.append('maxPrice', filters.maxPrice)
    // A chosen travel date keeps only treks that are in season that month.
    if (filters.date) params.append('month', Number(filters.date.slice(5, 7)))

    let cancelled = false
    setLoading(true)
    setError(null)

    request(`/api/treks?${params.toString()}`)
      .then(({ ok, data }) => {
        if (!ok || !Array.isArray(data)) throw new Error('Failed to fetch treks')
        if (!cancelled) setTreks(data)
      })
      .catch(err => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    // Ignore responses that arrive after the filters have changed again.
    return () => { cancelled = true }
  }, [filters.query, filters.maxPrice, filters.date])

  if (loading) {
    return (
      <section id="treks" className="main container section">
        <div className="secTitle"><h3 className="title">Loading treks...</h3></div>
      </section>
    )
  }

  if (error) {
    return (
      <section id="treks" className="main container section">
        <div className="secTitle"><h3 className="title">Could not load treks. Is the server running?</h3></div>
      </section>
    )
  }

  return (
    <section id="treks" className="main container section">
      <div className="secTitle">
        <h3 className="title">Most visited destinations</h3>
      </div>

      {treks.length === 0 ? (
        <p className="noResults">No treks match your search. Try adjusting the filters.</p>
      ) : (
        <div className="secContent grid">
          {treks.map(trek => (
            <div key={trek._id} className="singleDestination">
              <div className="imageDiv">
                <img src={trekImages[trek.imgKey]} alt={trek.destTitle} />
              </div>
              <div className="cardInfo">
                <h4 className="destTitle">{trek.destTitle}</h4>
                <span
                  className="continent flex mapsLink"
                  title="View on Google Maps"
                  onClick={() => window.open(`https://www.google.com/maps?q=${trek.coordinates.lat},${trek.coordinates.lng}`, '_blank')}
                >
                  <HiOutlineLocationMarker className='icon' />
                  <span className="name">{trek.location}</span>
                </span>
                <div className="fees flex">
                  <div className="grade">
                    <span>{trek.grade}</span>
                  </div>
                  <div className="price">
                    <h5>{trek.feesDisplay}</h5>
                  </div>
                </div>
                <div className="desc">
                  <p>{trek.description}</p>
                </div>
                <button className='btn flex' onClick={() => navigate(`/trek/${trek._id}`)}>
                  DETAILS <HiOutlineClipboardCheck className="icon" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default Main
