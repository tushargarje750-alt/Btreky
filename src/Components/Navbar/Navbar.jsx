import { useState } from 'react';
import { Link } from 'react-router-dom'
import './navbar.scss'
import { IoIosCloseCircle } from "react-icons/io"
import { TbGridDots } from "react-icons/tb"
import { useAuth } from '../../context/AuthContext'
import Auth from '../../Pages/Auth/Auth'

const Navbar = () => {
  const [active, setActive] = useState('navBar')
  const [showAuth, setShowAuth] = useState(false)
  const { user, logout } = useAuth()

  const showNav = () => setActive('navBar activeNavbar')
  const removeNavbar = () => setActive('navBar')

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
                <Link to="/" className="navLink" onClick={removeNavbar}>Treks</Link>
              </li>
              <li className="navItem">
                <Link to="/" className="navLink" onClick={removeNavbar}>Community</Link>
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
                <button className="btn" onClick={() => { setShowAuth(true); removeNavbar() }}>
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

      {showAuth && <Auth onClose={() => setShowAuth(false)} />}
    </>
  )
}

export default Navbar
