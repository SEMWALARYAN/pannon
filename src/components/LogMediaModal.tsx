"use client"
import React, { useState, useEffect } from 'react'
import { MediaItem, DiaryLog } from '@/context/AuthContext'
import { X, ThumbsUp, ThumbsDown, Star, Heart } from 'lucide-react'
import styles from './LogMediaModal.module.css'

interface LogMediaModalProps {
  isOpen: boolean
  onClose: () => void
  catalog: CatalogItem[]
  preselectedItem?: CatalogItem | null
  onSave: (log: Omit<DiaryLog, 'id' | 'userId'>) => void
}

type CatalogItem = MediaItem

export default function LogMediaModal({ isOpen, onClose, catalog, preselectedItem, onSave }: LogMediaModalProps) {
  const [selectedType, setSelectedType] = useState<'movie' | 'book' | 'music' | 'game'>('movie')
  const [selectedMediaId, setSelectedMediaId] = useState('')
  
  const [recommended, setRecommended] = useState<boolean>(true)
  const [rating, setRating] = useState(5)
  const [review, setReview] = useState('')
  const [liked, setLiked] = useState(false)
  const [loggedAt, setLoggedAt] = useState('')

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    setLoggedAt(today)

    if (preselectedItem) {
      setSelectedType(preselectedItem.type)
      setSelectedMediaId(preselectedItem.id)
    } else {
      const filtered = catalog.filter(item => item.type === selectedType)
      if (filtered.length > 0) {
        setSelectedMediaId(filtered[0].id)
      }
    }

    setRecommended(true)
    setRating(5)
    setReview('')
    setLiked(false)
  }, [isOpen, preselectedItem, selectedType, catalog])

  if (!isOpen) return null

  const filteredCatalog = catalog.filter(item => item.type === selectedType)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMediaId) return

    onSave({
      mediaId: selectedMediaId,
      mediaType: selectedType,
      rating,
      recommended,
      loggedAt,
      discoveryDate: loggedAt,
      discoveryStory: '',
      review,
      liked
    })
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={`${styles.modal} pannon-card animate-pannon-reveal`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>WRITE A CRITIQUE FOR PANNON COMMUNITY</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {!preselectedItem && (
            <div className={styles.row}>
              <div className={styles.inputGroup} style={{ flex: 1 }}>
                <label>Media Category</label>
                <div className={styles.typeSelector}>
                  {(['movie', 'book', 'music', 'game'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`${styles.typeBtn} ${selectedType === t ? styles.activeType : ''}`}
                      onClick={() => setSelectedType(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.inputGroup} style={{ flex: 1.5 }}>
                <label>Select catalog item</label>
                <select
                  value={selectedMediaId}
                  onChange={(e) => setSelectedMediaId(e.target.value)}
                  className="pannon-input"
                  required
                >
                  <option value="" disabled>Choose...</option>
                  {filteredCatalog.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} ({item.year})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {preselectedItem && (
            <div className={styles.preselectedInfo}>
              <h3>Reviewing: <strong>{preselectedItem.title}</strong></h3>
              <p>{preselectedItem.creator} ({preselectedItem.year})</p>
            </div>
          )}

          {/* Thumbs Recommendation Choice */}
          <div className={styles.inputGroup}>
            <label>Do you recommend this media?</label>
            <p className={styles.helperText}>Select whether you recommend this work to others in your server circle.</p>
            <div className={styles.recommendBlock}>
              <button
                type="button"
                className={`${styles.recommendBtn} ${styles.yesBtn} ${recommended ? styles.activeYes : ''}`}
                onClick={() => setRecommended(true)}
              >
                <ThumbsUp size={18} fill={recommended ? 'currentColor' : 'transparent'} />
                <span>Yes</span>
              </button>

              <button
                type="button"
                className={`${styles.recommendBtn} ${styles.noBtn} ${!recommended ? styles.activeNo : ''}`}
                onClick={() => setRecommended(false)}
              >
                <ThumbsDown size={18} fill={!recommended ? 'currentColor' : 'transparent'} />
                <span>No</span>
              </button>
            </div>
          </div>

          <div className={styles.row}>
            {/* Star Score Selector */}
            <div className={styles.inputGroup} style={{ flex: 1.2 }}>
              <label>Experience Score Rating</label>
              <div className={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={styles.starBtn}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      size={20}
                      className={styles.starIcon}
                      fill={star <= rating ? 'var(--pannon-gold)' : 'transparent'}
                      stroke={star <= rating ? 'var(--pannon-gold)' : 'var(--text-muted)'}
                    />
                  </button>
                ))}
                <span className={styles.ratingLabel}>{rating} / 5 Stars</span>
              </div>
            </div>

            <div className={styles.inputGroup} style={{ flex: 1 }}>
              <label htmlFor="loggedAt">Date Logged</label>
              <input
                type="date"
                id="loggedAt"
                value={loggedAt}
                onChange={(e) => setLoggedAt(e.target.value)}
                className="pannon-input"
                required
              />
            </div>
          </div>

          {/* Written review textarea */}
          <div className={styles.inputGroup}>
            <label htmlFor="reviewText">Written Review / Public Comments</label>
            <textarea
              id="reviewText"
              value={review}
              onChange={(e) => setReview(e.target.value)}
              className="pannon-input"
              rows={4}
              placeholder="Describe what you liked or disliked about this media item..."
              required
            ></textarea>
          </div>

          {/* Favorite heart */}
          <button
            type="button"
            className={`${styles.favoriteBtn} ${liked ? styles.favoriteActive : ''}`}
            onClick={() => setLiked(!liked)}
          >
            <Heart size={16} fill={liked ? 'var(--pannon-gold)' : 'transparent'} stroke="var(--pannon-gold)" />
            <span>{liked ? 'Added to My Favorites' : 'Add to My Favorites'}</span>
          </button>

          <div className={styles.footer}>
            <button type="button" className="btn-pannon-muted" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pannon-play">
              Submit Review
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
