import { useState } from 'react'
import './packingList.scss'

const PackingList = ({ trek }) => {
  const [loading, setLoading] = useState(false)
  const [packingData, setPackingData] = useState(null)
  const [error, setError] = useState(null)
  const [checked, setChecked] = useState({})

  const generate = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/ai/packing-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trekName: trek.destTitle,
          grade: trek.grade,
          maxAltitude: trek.maxAltitude,
          duration: trek.duration,
          bestSeason: trek.bestSeason,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate list')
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

      {!packingData && !loading && (
        <button className="btn generateBtn" onClick={generate}>
          ✨ Generate My Packing List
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
