import React from 'react'
import { Link } from 'react-router-dom'
import './footer.scss'

import video2 from '../../Assets/video2.mp4'
import logo from '../../Assets/BTreky.png'

import { FaInstagram, FaFacebook, FaTwitter, FaYoutube } from 'react-icons/fa'

const Footer = () => {
  return (
    <section className='footer'>
      <div className="videoDiv">
        <video src={video2} loop autoPlay muted type="video/mp4"></video>
      </div>

      <div className="footer-container">
        <div className="footer-section about">
          <img src={logo} alt="BTreky Logo" className="logo" />
          <p>
            Embark on breathtaking adventures with Btreky. Explore nature, challenge
            yourself, and create unforgettable memories.
          </p>
        </div>

        <div className="footer-section">
          <h2>Explore</h2>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/">Treks</Link></li>
            <li><Link to="/">Destinations</Link></li>
            <li><Link to="/">Guides</Link></li>
            <li><Link to="/">Contact Us</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h2>Resources</h2>
          <ul>
            <li><Link to="/">Privacy Policy</Link></li>
            <li><Link to="/">Terms &amp; Conditions</Link></li>
            <li><Link to="/">FAQs</Link></li>
            <li><Link to="/">Safety Tips</Link></li>
          </ul>
        </div>

        <div className="footer-section contact">
          <h2>Contact Us</h2>
          <p>📍 Mumbai, Maharashtra, India</p>
          <p>📞 +91 98765 43210</p>
          <p>✉️ info@btreky.com</p>
          <div className="social-icons flex">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebook /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter"><FaTwitter /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 Btreky | Crafted with <span>🌿 Nature Love</span></p>
      </div>
    </section>
  )
}

export default Footer
