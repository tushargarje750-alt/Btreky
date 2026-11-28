import React from 'react';
import './home.scss'
import video from '../../Assets/video1.mp4'
import { GrLocation } from 'react-icons/gr'
import { HiFilter } from 'react-icons/hi'
import { FiFacebook } from 'react-icons/fi'
import { AiOutlineInstagram } from 'react-icons/ai'
import { SiTripadvisor } from 'react-icons/si'
import { BsListTask } from 'react-icons/bs'
import { TbApps } from 'react-icons/tb'

const DEFAULT_FILTERS = { query: '', date: '', maxPrice: 25000 }

const Home = ({ filters, setFilters }) => {
  const handleSearch = (e) => setFilters(prev => ({ ...prev, query: e.target.value }))
  const handleDate = (e) => setFilters(prev => ({ ...prev, date: e.target.value }))
  const handlePrice = (e) => setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))
  const resetFilters = () => setFilters(DEFAULT_FILTERS)
  const hasFilters = filters.query || filters.date || filters.maxPrice < DEFAULT_FILTERS.maxPrice

  return (
    <section className='home'>
      <div className='overlay'></div>
      <video src={video} muted autoPlay loop type='video/mp4'></video>

      <div className='homeContent container'>
        <div className='textDiv'>
          <span className='smallText'>Our Packages</span>
          <h1 className='homeTitle'>Search Your Treks</h1>
        </div>

        <div className="cardDiv grid">
          <div className="destinationInput">
            <label>Search your destination:</label>
            <div className="input flex">
              <input
                type="text"
                placeholder='Enter the destination...'
                value={filters.query}
                onChange={handleSearch}
              />
              <GrLocation className="icon" />
            </div>
          </div>

          <div className="dateInput">
            <label>Travel date (shows treks in season):</label>
            <div className="input flex">
              <input type="date" value={filters.date} onChange={handleDate} />
            </div>
          </div>

          <div className="priceInput">
            <label>
              Max price: <strong>Rs.{filters.maxPrice.toLocaleString()}</strong>
            </label>
            <div className="input flex">
              <input
                type="range"
                max="25000"
                min="700"
                value={filters.maxPrice}
                onChange={handlePrice}
              />
            </div>
          </div>

          <button
            type="button"
            className="searchOptions flex"
            onClick={resetFilters}
            disabled={!hasFilters}
          >
            <HiFilter className="icon" />
            <span>RESET FILTERS</span>
          </button>
        </div>

        <div className="homeFooterIcons flex">
          <div className="rightIcons">
            <FiFacebook className="icon" />
            <AiOutlineInstagram className="icon" />
            <SiTripadvisor className="icon" />
          </div>
          <div className="leftIcons">
            <BsListTask className="icon" />
            <TbApps className="icon" />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Home
