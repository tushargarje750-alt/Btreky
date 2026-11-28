import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { request, errorMessage } from '../../api'
import { IS_DEMO, DEMO_ACCOUNTS } from '../../demo/config'
import './auth.scss'

const Auth = ({ onClose, notice }) => {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register'
    const body = tab === 'login'
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password }

    try {
      const { ok, data } = await request(endpoint, { method: 'POST', body })

      if (!ok || !data?.token) {
        setError(errorMessage(data))
      } else {
        login(data.user, data.token)
        onClose()
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="authOverlay" onClick={onClose}>
      <div className="authModal" onClick={e => e.stopPropagation()}>
        <button className="closeBtn" onClick={onClose}>✕</button>

        <div className="authTabs flex">
          <button
            className={tab === 'login' ? 'tabBtn active' : 'tabBtn'}
            onClick={() => { setTab('login'); setError('') }}
          >
            Login
          </button>
          <button
            className={tab === 'register' ? 'tabBtn active' : 'tabBtn'}
            onClick={() => { setTab('register'); setError('') }}
          >
            Sign Up
          </button>
        </div>

        {notice && <p className="authNotice">{notice}</p>}

        {IS_DEMO && tab === 'login' && (
          <div className="demoHint">
            <p>Demo accounts (they only exist in your browser):</p>
            {DEMO_ACCOUNTS.map(account => (
              <div className="demoAccount" key={account.email}>
                <span>
                  {account.label}: <code>{account.email}</code> / <code>{account.password}</code>
                </span>
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, email: account.email, password: account.password }))}
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="authForm">
          {tab === 'register' && (
            <div className="formGroup">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="formGroup">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="formGroup">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder={tab === 'register' ? 'Min. 6 characters' : 'Enter your password'}
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="authError">{error}</p>}

          <button type="submit" className="btn submitBtn" disabled={loading}>
            {loading ? 'Please wait...' : tab === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="switchText">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            className="switchBtn"
            onClick={() => { setTab(tab === 'login' ? 'register' : 'login'); setError('') }}
          >
            {tab === 'login' ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Auth
