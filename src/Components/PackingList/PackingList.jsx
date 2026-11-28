import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { errorMessage } from '../../api'
import './packingList.scss'

const PackingList = ({ trek }) => {
  const { user, authFetch, openAuth } = useAuth()
  const [loading, setLoading] = useState(false)
  const [packingData, setPackingData] = useState(null)
  const [error, setError] = useState(null)
  const [checked, setChecked] = useState({})

  const generate = async () => {
    if (!user) {
      openAuth('Log in to generate an AI packing list.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { ok, data } = await authFetch('/api/ai/packing-list', {
        method: 'POST',
        body: { trekId: trek._id },
      })
      if (!ok || !Array.isArray(data?.categories)) throw new Error(errorMessage(data, 'Failed to generate list'))
      setPackingData(data)
      setChecked({})
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleItem = key => {
    setChecked(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const totalItems = packingData?.categories.reduce((sum, c) => sum + c.items.length, 0) ?? 0
  const checkedCount = Object.values(checked).filter(Boolean).length

  return (
    <div className="packingList">
      <div className="packingHeader">
        <div className="packingTitle">
          <span className="packingIcon">🎒</span>
          <h2>AI Packing List</h2>
          <span className="aiChip">✨ AI</span>
        </div>
        {!packingData && (
          <p className="packingSubtitle">
            Get a personalized packing checklist tailored to this trek's difficulty, altitude, and season.
          </p>
        )}
      </div>

      {!packingData && !loading && !error && (
        <button className="btn generateBtn" onClick={generate}>
          {user ? '✨ Generate My Packing List' : 'Log in to generate a packing list'}
        </button>
      )}

      {loading && (
        <div className="packingLoading">
          <div className="packingSpinner" />
          <p>Generating your personalized checklist...</p>
        </div>
      )}

      {error && (
        <div className="packingError">
          <p>⚠️ {error}</p>
          <button className="btn" onClick={generate}>Try Again</button>
        </div>
      )}

      {packingData && (
        <>
          <div className="packingProgress">
            <span>{checkedCount} / {totalItems} items packed</span>
            <div className="packingBar">
              <div
                className="packingBarFill"
                style={{ width: `${totalItems > 0 ? (checkedCount / totalItems) * 100 : 0}%` }}
              />
            </div>
          </div>

          <div className="categories">
            {packingData.categories.map((cat, catIdx) => (
              <div key={catIdx} className="category">
                <h3 className="categoryName">{cat.name}</h3>
                <ul className="itemList">
                  {cat.items.map((item, itemIdx) => {
                    const key = `${catIdx}-${itemIdx}`
                    const isChecked = !!checked[key]
                    return (
                      <li
                        key={itemIdx}
                        className={`packItem ${isChecked ? 'isChecked' : ''}`}
                        onClick={() => toggleItem(key)}
                      >
                        <span className="checkBox">{isChecked ? '✓' : ''}</span>
                        <span className="itemText">{item}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>

          <button className="regenerateBtn" onClick={generate}>
            ↻ Regenerate List
          </button>
        </>
      )}
    </div>
  )
}

export default PackingList
