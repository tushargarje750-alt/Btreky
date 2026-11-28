import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { trekImages } from '../../data/images'
import { errorMessage } from '../../api'
import { HiOutlinePencil, HiOutlineTrash, HiOutlinePlus, HiOutlineUsers, HiOutlineBookOpen, HiOutlineMap } from 'react-icons/hi'
import './adminDashboard.scss'

const IMAGE_KEYS = Object.keys(trekImages)

const emptyForm = {
  imgKey: IMAGE_KEYS[0], destTitle: '', location: '', grade: 'Easy', fees: '', feesDisplay: '',
  duration: '', maxAltitude: '', bestSeason: '', description: '', highlights: '',
  lat: '', lng: '',
}

const AdminDashboard = () => {
  const { user, authFetch } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [treks, setTreks] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editTrek, setEditTrek] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('overview')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  const fetchStats = useCallback(async () => {
    try {
      const { ok, data } = await authFetch('/api/admin/stats')
      if (ok && data) setStats(data)
      else setError(errorMessage(data, 'Could not load stats'))
    } catch {
      setError('Could not connect to server')
    }
  }, [authFetch])

  const fetchTreks = useCallback(async () => {
    try {
      const { ok, data } = await authFetch('/api/admin/treks')
      if (ok && Array.isArray(data)) setTreks(data)
      else setError(errorMessage(data, 'Could not load treks'))
    } catch {
      setError('Could not connect to server')
    }
  }, [authFetch])

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return }
    fetchStats()
    fetchTreks()
  }, [user, navigate, fetchStats, fetchTreks])

  const openAdd = () => { setForm(emptyForm); setEditTrek(null); setFormError(''); setShowForm(true) }

  const openEdit = (trek) => {
    setForm({
      ...emptyForm,
      ...trek,
      highlights: (trek.highlights || []).join('\n'),
      lat: trek.coordinates?.lat ?? '',
      lng: trek.coordinates?.lng ?? '',
    })
    setEditTrek(trek._id)
    setFormError('')
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trek? Its bookings and reviews will no longer show a trek.')) return
    setError('')
    try {
      const { ok, data } = await authFetch(`/api/admin/treks/${id}`, { method: 'DELETE' })
      if (!ok) setError(errorMessage(data, 'Could not delete the trek'))
    } catch {
      setError('Could not connect to server')
    }
    fetchTreks()
    fetchStats()
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const fees = Number(form.fees)
    const lat = Number(form.lat)
    const lng = Number(form.lng)
    if (!Number.isFinite(fees) || fees < 0) { setFormError('Price must be a number'); return }
    if (form.lat === '' || form.lng === '' || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setFormError('Latitude and longitude must be numbers')
      return
    }

    setSaving(true)
    setFormError('')
    const body = {
      imgKey: form.imgKey,
      destTitle: form.destTitle,
      location: form.location,
      grade: form.grade,
      fees,
      feesDisplay: form.feesDisplay || `Rs.${fees.toLocaleString('en-IN')}`,
      duration: form.duration,
      maxAltitude: form.maxAltitude,
      bestSeason: form.bestSeason,
      description: form.description,
      highlights: form.highlights.split('\n').map(h => h.trim()).filter(Boolean),
      coordinates: { lat, lng },
    }
    const url = editTrek ? `/api/admin/treks/${editTrek}` : '/api/admin/treks'
    const method = editTrek ? 'PUT' : 'POST'

    try {
      const { ok, data } = await authFetch(url, { method, body })
      if (!ok) {
        setFormError(errorMessage(data, 'Could not save the trek'))
        return
      }
      setShowForm(false)
      fetchTreks()
      fetchStats()
    } catch {
      setFormError('Could not connect to server')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  return (
    <div className="adminDashboard container section">
      <div className="adminHeader">
        <h1>Admin Dashboard</h1>
        <div className="adminTabs flex">
          <button className={tab === 'overview' ? 'tabBtn active' : 'tabBtn'} onClick={() => setTab('overview')}>Overview</button>
          <button className={tab === 'treks' ? 'tabBtn active' : 'tabBtn'} onClick={() => setTab('treks')}>Manage Treks</button>
        </div>
      </div>

      {error && <p className="adminError">{error}</p>}

      {tab === 'overview' && stats && (
        <>
          <div className="statsGrid">
            <div className="statCard">
              <HiOutlineMap className="statIcon" />
              <div><span className="statNum">{stats.trekCount}</span><span className="statLabel">Total Treks</span></div>
            </div>
            <div className="statCard">
              <HiOutlineUsers className="statIcon" />
              <div><span className="statNum">{stats.userCount}</span><span className="statLabel">Registered Users</span></div>
            </div>
            <div className="statCard">
              <HiOutlineBookOpen className="statIcon" />
              <div><span className="statNum">{stats.bookingCount}</span><span className="statLabel">Total Bookings</span></div>
            </div>
          </div>

          <div className="recentBookings">
            <h2>Recent Bookings</h2>
            {!stats.recentBookings?.length ? (
              <p className="emptyText">No bookings yet.</p>
            ) : (
              <div className="bookingsTable">
                <div className="tableHeader">
                  <span>User</span><span>Trek</span><span>Status</span>
                </div>
                {stats.recentBookings.map(b => (
                  <div key={b._id} className="tableRow">
                    <span>{b.user?.name || '—'}</span>
                    <span>{b.trek?.destTitle || '—'}</span>
                    <span className={`badge ${b.status}`}>{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'treks' && (
        <div className="treksManager">
          <div className="treksManagerHeader flex">
            <h2>All Treks ({treks.length})</h2>
            <button className="btn addBtn flex" onClick={openAdd}>
              <HiOutlinePlus /> Add Trek
            </button>
          </div>

          <div className="trekTable">
            <div className="tableHeader">
              <span>Name</span><span>Location</span><span>Grade</span><span>Price</span><span>Actions</span>
            </div>
            {treks.map(trek => (
              <div key={trek._id} className="tableRow">
                <span className="trekName">{trek.destTitle}</span>
                <span>{trek.location}</span>
                <span className={`grade ${trek.grade.toLowerCase()}`}>{trek.grade}</span>
                <span>{trek.feesDisplay}</span>
                <span className="actions flex">
                  <button className="iconBtn edit" onClick={() => openEdit(trek)} aria-label={`Edit ${trek.destTitle}`}><HiOutlinePencil /></button>
                  <button className="iconBtn delete" onClick={() => handleDelete(trek._id)} aria-label={`Delete ${trek.destTitle}`}><HiOutlineTrash /></button>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <div className="formOverlay" onClick={() => setShowForm(false)}>
          <div className="trekFormModal" onClick={e => e.stopPropagation()}>
            <h2>{editTrek ? 'Edit Trek' : 'Add New Trek'}</h2>
            <form onSubmit={handleSave} className="trekForm">
              <div className="formGrid">
                <div className="formGroup">
                  <label>Image</label>
                  <select name="imgKey" value={form.imgKey} onChange={handleChange}>
                    {IMAGE_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div className="formGroup">
                  <label>Grade</label>
                  <select name="grade" value={form.grade} onChange={handleChange}>
                    <option>Easy</option><option>Intermediate</option><option>Hard</option>
                  </select>
                </div>
                {[
                  ['destTitle', 'Destination Name'],
                  ['location', 'Location (State)'],
                  ['fees', 'Price (number)'],
                  ['feesDisplay', 'Price Display (e.g. Rs.700)'],
                  ['duration', 'Duration (e.g. 2 Days)'],
                  ['maxAltitude', 'Max Altitude'],
                  ['bestSeason', 'Best Season (e.g. October – March)'],
                  ['lat', 'Latitude'],
                  ['lng', 'Longitude'],
                ].map(([name, label]) => (
                  <div className="formGroup" key={name}>
                    <label>{label}</label>
                    <input type="text" name={name} value={form[name]} onChange={handleChange} required={name !== 'feesDisplay'} />
                  </div>
                ))}
              </div>
              <div className="formGroup full">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} required />
              </div>
              <div className="formGroup full">
                <label>Highlights (one per line)</label>
                <textarea name="highlights" value={form.highlights} onChange={handleChange} rows={3} required />
              </div>
              {formError && <p className="adminError">{formError}</p>}
              <div className="formActions flex">
                <button type="button" className="cancelFormBtn" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? 'Saving...' : editTrek ? 'Save Changes' : 'Add Trek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
