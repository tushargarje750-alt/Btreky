import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, HashRouter, Routes, Route } from 'react-router-dom'
import './app.css'
import { AuthProvider } from './context/AuthContext'
import Navbar from './Components/Navbar/Navbar'
import Home from './Components/Home/Home'
import Main from './Components/Main/Main'
import Footer from './Components/Footer/Footer'
import TrekDetail from './Pages/TrekDetail/TrekDetail'
import MyBookings from './Pages/MyBookings/MyBookings'
import AdminDashboard from './Pages/Admin/AdminDashboard'
import TrekRecommender from './Pages/Recommender/TrekRecommender'

// The GitHub Pages demo can't rewrite unknown paths to index.html, so it
// uses hash URLs (/#/trek/…). Demo-only code is loaded only in demo builds.
const isDemo = process.env.REACT_APP_DEMO === 'true'
const Router = isDemo ? HashRouter : BrowserRouter
const DemoBanner = isDemo ? lazy(() => import('./demo/DemoBanner')) : null

const App = () => {
  const [filters, setFilters] = useState({ query: '', date: '', maxPrice: 25000 })

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Home filters={filters} setFilters={setFilters} />
                <Main filters={filters} />
                <Footer />
              </>
            }
          />
          <Route path="/trek/:id"     element={<><Navbar /><TrekDetail /><Footer /></>} />
          <Route path="/my-bookings"  element={<><Navbar /><MyBookings /><Footer /></>} />
          <Route path="/admin"        element={<><Navbar /><AdminDashboard /><Footer /></>} />
          <Route path="/recommend"    element={<><Navbar /><TrekRecommender /><Footer /></>} />
        </Routes>
        {DemoBanner && (
          <Suspense fallback={null}>
            <DemoBanner />
          </Suspense>
        )}
      </Router>
    </AuthProvider>
  )
}

export default App
