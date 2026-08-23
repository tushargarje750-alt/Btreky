import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { HiOutlinePencil, HiOutlineTrash, HiOutlinePlus, HiOutlineUsers, HiOutlineBookOpen, HiOutlineMap } from 'react-icons/hi'
import './adminDashboard.scss'

const IMGE_KEYS = ['kalavantin', 'anjaneri', 'gurez', 'everest', 'rajmachi', 'harishchandragad', 'sandhan', 'kedarkantha', 'hampta', 'valleyofflowers', 'roopkund', 'chopta']

const emptyForm = { imgKey: 'kalavantin', destTitle: '', location: '', grade: 'Easy', fees: '', feesDisplay: '', duration: '', maxAltitude: '', bestSeason: '', description: '', highlights: '' }

const AdminDashboard = () => {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [treks, setTreks] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editTrek, setEditTrek] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return }
    fetchStats()
    fetchTreks()
  }, [user, navigate])

  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  const fetchStats = () =>
    fetch('/api/admin/stats', { headers: authHeaders })
      .then(r => r.json()).then(setStats)

  const fetchTreks = () =>
    fetch('/api/admin/treks', { headers: authHeaders })
      .then(r => r.json()).then(setTreks)

  const openAdd = () => { setForm(emptyForm); setEditTrek(null); setShowForm(true) }

  const openEdit = (trek) => {
    setForm({ ...trek, highlights: trek.highlights.join('\n'), fees: trek.fees })
    setEditTrek(trek._id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trek?')) return
    await fetch(`/api/admin/treks/${id}`, { method: 'DELETE', headers: authHeaders })
    fetchTreks()
    fetchStats()
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const body = {
      ...form,
      fees: Number(form.fees),
      feesDisplay: form.feesDisplay || `Rs.${Number(form.fees).toLocaleString()}`,
      highlights: form.highlights.split('\n').map(h => h.trim()).filter(Boolean),
    }
    const url = editTrek ? `/api/admin/treks/${editTrek}` : '/api/admin/treks'
    const method = editTrek ? 'PUT' : 'POST'
    await fetch(url, { method, headers: authHeaders, body: JSON.stringify(body) })
    setSaving(false)
    setShowForm(false)
    fetchTreks()
    fetchStats()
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
            {stats.recentBookings.length === 0 ? (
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
                  <button className="iconBtn edit" onClick={() => openEdit(trek)}><HiOutlinePencil /></button>
                  <button className="iconBtn delete" onClick={() => handleDelete(trek._id)}><HiOutlineTrash /></button>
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
                    {IMGE_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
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
                  ['duration', 'Duration'],
                  ['maxAltitude', 'Max Altitude'],
                  ['bestSeason', 'Best Season'],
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
