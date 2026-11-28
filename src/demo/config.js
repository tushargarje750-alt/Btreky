// Demo builds (REACT_APP_DEMO=true) run without a server: requests to /api
// are answered in the browser by src/demo/demoApi.js.
export const IS_DEMO = process.env.REACT_APP_DEMO === 'true'

// Public sign-ins for the demo's built-in accounts. They only exist in the
// visitor's own browser storage.
export const DEMO_ACCOUNTS = [
  { label: 'Traveller', email: 'demo@btreky.app', password: 'demo1234' },
  { label: 'Admin', email: 'admin@btreky.app', password: 'admin1234' },
]

export const DEMO_STORAGE_KEY = 'btreky_demo_v1'

export const demoAsset = file => `${process.env.PUBLIC_URL}/${file}`
