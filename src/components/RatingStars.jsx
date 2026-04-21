import { useState } from 'react'

const RatingStars = ({ value = 0, onChange, readOnly = false, max = 10 }) => {
  const [hover, setHover] = useState(0)
  const display = hover || value

  return (
    <div className={`rating-stars ${readOnly ? 'readonly' : ''}`}>
      {Array.from({ length: max }, (_, i) => i + 1).map(star => (
        <button
          key={star}
          type="button"
          className={`star ${star <= display ? 'filled' : ''}`}
          onClick={() => !readOnly && onChange?.(star)}
          onMouseEnter={() => !readOnly && setHover(star)}
          onMouseLeave={() => !readOnly && setHover(0)}
          disabled={readOnly}
        >
          ★
        </button>
      ))}
      {!readOnly && <span className="rating-value">{value > 0 ? `${value}/10` : '—'}</span>}
    </div>
  )
}

export default RatingStars