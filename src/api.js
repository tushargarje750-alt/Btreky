// In development the Create React App proxy forwards /api to localhost:5000.
// For a deployed frontend, set REACT_APP_API_URL to the API's address,
// e.g. REACT_APP_API_URL=https://btreky-api.onrender.com
const API_BASE = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '')

export const apiUrl = path => `${API_BASE}${path}`

// fetch() wrapper that sends JSON, adds the auth header, and never throws
// on an empty or non-JSON response body. Network failures still throw.
// Demo builds (REACT_APP_DEMO=true) answer every call in the browser instead;
// that code sits in a separate chunk that normal builds never download.
export const request = async (path, { token, body, headers, ...options } = {}) => {
  if (process.env.REACT_APP_DEMO === 'true') {
    const { demoRequest } = await import('./demo/demoApi')
    return demoRequest(path, { method: options.method, body, token })
  }

  const res = await fetch(apiUrl(path), {
    ...options,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    // empty or non-JSON body
  }
  return { ok: res.ok, status: res.status, data }
}

export const errorMessage = (data, fallback = 'Something went wrong') =>
  data?.message || data?.error || fallback

// Today's date as YYYY-MM-DD in the visitor's own time zone.
export const todayLocal = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

// Booking dates are stored as UTC midnight of the chosen day, so format them
// in UTC to show the day the user picked, wherever they are.
export const formatTrekDate = (date, options = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(date).toLocaleDateString('en-IN', { ...options, timeZone: 'UTC' })
