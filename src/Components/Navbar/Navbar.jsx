import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './navbar.scss'
import { IoIosCloseCircle } from "react-icons/io"
import { TbGridDots } from "react-icons/tb"
import { useAuth } from '../../context/AuthContext'
import Auth from '../../Pages/Auth/Auth'

const Navbar = () => {
  const [active, setActive] = useState('navBar')
  const { user, logout, authModal, openAuth, closeAuth } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const showNav = () => setActive('navBar activeNavbar')
  const removeNavbar = () => setActive('navBar')

  // Jump to the trek list on the home page, from any page.
  const goToTreks = (e) => {
    e.preventDefault()
    removeNavbar()
    const scroll = () => document.getElementById('treks')?.scrollIntoView({ behavior: 'smooth' })
    if (location.pathname === '/') scroll()
    else {
      navigate('/')
      setTimeout(scroll, 100)
    }
  }

  return (
    <>
      <section className="navBarSection">
        <header className="header flex">
          <div className="logoDiv">
            <Link to="/" className="logo flex">
              <h1>BTreky</h1>
            </Link>
          </div>

          <div className={active}>
            <ul className="navLists flex">
              <li className="navItem">
                <Link to="/" className="navLink" onClick={removeNavbar}>Home</Link>
              </li>
              <li className="navItem">
                <a href={`${process.env.PUBLIC_URL}/`} className="navLink" onClick={goToTreks}>Treks</a>
              </li>
              <li className="navItem">
                <Link to="/recommend" className="navLink aiNavLink" onClick={removeNavbar}>✨ AI Recommender</Link>
              </li>
              {user && (
                <li className="navItem">
                  <Link to="/my-bookings" className="navLink" onClick={removeNavbar}>My Bookings</Link>
                </li>
              )}
              {user?.role === 'admin' && (
                <li className="navItem">
                  <Link to="/admin" className="navLink adminLink" onClick={removeNavbar}>Admin</Link>
                </li>
              )}
              {user ? (
                <>
                  <li className="navItem navUser">
                    <span className="navLink">Hi, {user.name.split(' ')[0]}</span>
                  </li>
                  <button className="btn" onClick={() => { logout(); removeNavbar() }}>
                    Logout
                  </button>
                </>
              ) : (
                <button className="btn" onClick={() => { openAuth(); removeNavbar() }}>
                  Login / SignUp
                </button>
              )}
            </ul>

            <div onClick={removeNavbar} className='closeNavbar'>
              <IoIosCloseCircle className="icon" />
            </div>
          </div>

          <div onClick={showNav} className="toggleNavbar">
            <TbGridDots className="icon" />
          </div>
        </header>
      </section>

      {authModal && <Auth notice={authModal.notice} onClose={closeAuth} />}
    </>
  )
}

export default Navbar
