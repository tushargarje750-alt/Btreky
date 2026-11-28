import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { trekImages } from '../../data/images'
import { useAuth } from '../../context/AuthContext'
import { errorMessage } from '../../api'
import './trekRecommender.scss'

const steps = [
  {
    key: 'fitnessLevel',
    question: "What's your fitness level?",
    emoji: '💪',
    options: [
      { label: 'Beginner', sub: 'New to trekking' },
      { label: 'Intermediate', sub: 'Some experience' },
      { label: 'Expert', sub: 'Seasoned trekker' },
    ],
  },
  {
    key: 'budget',
    question: 'What is your budget per person?',
    emoji: '💰',
    options: [
      { label: 'Under ₹1,000', sub: 'Day trips only' },
      { label: '₹1,000 – ₹5,000', sub: 'Weekend treks' },
      { label: '₹5,000 – ₹15,000', sub: 'Multi-day treks' },
      { label: '₹15,000+', sub: 'Premium expeditions' },
    ],
  },
  {
    key: 'duration',
    question: 'How many days can you spare?',
    emoji: '📅',
    options: [
      { label: '1 Day', sub: 'Quick getaway' },
      { label: '2-3 Days', sub: 'Long weekend' },
      { label: '4-7 Days', sub: 'Week-long' },
      { label: '8+ Days', sub: 'Extended expedition' },
    ],
  },
  {
    key: 'region',
    question: 'Which region do you prefer?',
    emoji: '🗺️',
    options: [
      { label: 'Maharashtra', sub: 'Sahyadri & Konkan' },
      { label: 'Himalayas', sub: 'Uttarakhand & HP' },
      { label: 'Kashmir', sub: 'Valley & passes' },
      { label: 'Any Region', sub: 'Surprise me!' },
    ],
  },
]

const TrekRecommender = () => {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const { user, authFetch, openAuth } = useAuth()

  const handleSelect = async option => {
    const step = steps[currentStep]
    const newAnswers = { ...answers, [step.key]: option.label }
    setAnswers(newAnswers)

    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1)
      return
    }

    if (!user) {
      openAuth('Log in to see your recommended trek. Your answers are kept.')
      return
    }

    await fetchRecommendation(newAnswers)
  }

  const fetchRecommendation = async prefs => {
    setLoading(true)
    setError(null)
    try {
      const { ok, status, data } = await authFetch('/api/ai/recommend', {
        method: 'POST',
        body: prefs,
      })
      if (status === 401) return
      if (!ok || !data?.trek) throw new Error(errorMessage(data, 'Something went wrong'))
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setCurrentStep(0)
    setAnswers({})
    setResult(null)
    setError(null)
    setLoading(false)
  }

  const progress = (currentStep / steps.length) * 100
  const allAnswered = steps.every(s => answers[s.key])

  if (loading) {
    return (
      <div className="recommender section container">
        <div className="recommenderCard loadingCard">
          <div className="aiSpinner" />
          <h2>Analysing your preferences...</h2>
          <p>Our AI is matching you with the perfect trek.</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="recommender section container">
        <div className="recommenderCard errorCard">
          <span className="errorIcon">⚠️</span>
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button className="btn" onClick={reset}>Try Again</button>
        </div>
      </div>
    )
  }

  if (result) {
    const { trek, explanation, source } = result
    return (
      <div className="recommender section container">
        <div className="resultWrapper">
          <div className="resultBadge">{source === 'ai' ? '✨ AI Recommended Trek' : '✨ Your Best Match'}</div>
          <div className="resultCard">
            <div className="resultImg">
              <img src={trekImages[trek.imgKey]} alt={trek.destTitle} />
              <div className="resultImgOverlay">
                <span className="gradeBadge">{trek.grade}</span>
              </div>
            </div>
            <div className="resultBody">
              <h2>{trek.destTitle}</h2>
              <p className="resultLocation">📍 {trek.location}</p>
              <div className="aiExplanation">
                <span className="aiLabel">Why this trek?</span>
                <p>{explanation}</p>
              </div>
              <div className="resultMeta">
                <div className="metaItem">
                  <span className="metaLabel">Duration</span>
                  <span className="metaValue">{trek.duration}</span>
                </div>
                <div className="metaItem">
                  <span className="metaLabel">Max Altitude</span>
                  <span className="metaValue">{trek.maxAltitude}</span>
                </div>
                <div className="metaItem">
                  <span className="metaLabel">Price / Person</span>
                  <span className="metaValue price">{trek.feesDisplay}</span>
                </div>
                <div className="metaItem">
                  <span className="metaLabel">Best Season</span>
                  <span className="metaValue">{trek.bestSeason}</span>
                </div>
              </div>
              <div className="resultActions">
                <button className="btn viewBtn" onClick={() => navigate(`/trek/${trek._id}`)}>
                  View Trek Details
                </button>
                <button className="btnOutline" onClick={reset}>
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const step = steps[currentStep]

  return (
    <div className="recommender section container">
      <div className="recommenderCard">
        <div className="recommenderHeader">
          <div className="headerTop">
            <span className="aiChip">✨ AI Powered</span>
          </div>
          <h1>Find Your Perfect Trek</h1>
          <p>Answer 4 quick questions and our AI will match you with the ideal trek from our collection.</p>
        </div>

        <div className="progressBar">
          <div className="progressFill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progressLabel">Step {currentStep + 1} of {steps.length}</div>

        <div className="questionSection">
          <div className="questionEmoji">{step.emoji}</div>
          <h2 className="questionText">{step.question}</h2>
          <div className="optionGrid">
            {step.options.map(opt => (
              <button
                key={opt.label}
                className={`optionBtn ${answers[step.key] === opt.label ? 'selected' : ''}`}
                onClick={() => handleSelect(opt)}
              >
                <span className="optLabel">{opt.label}</span>
                <span className="optSub">{opt.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {user && allAnswered && currentStep === steps.length - 1 && (
          <button className="btn showMatchBtn" onClick={() => fetchRecommendation(answers)}>
            Show my match
          </button>
        )}

        {currentStep > 0 && (
          <button className="backStepBtn" onClick={() => setCurrentStep(prev => prev - 1)}>
            ← Back
          </button>
        )}
      </div>
    </div>
  )
}

export default TrekRecommender
