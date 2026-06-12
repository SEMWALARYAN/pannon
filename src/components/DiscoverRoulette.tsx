"use client"
import React, { useState, useEffect, useRef } from 'react'
import { useAuth, MediaItem } from '@/context/AuthContext'
import { Disc, HelpCircle, Film, BookOpen, Gamepad2, ArrowRight } from 'lucide-react'
import styles from './DiscoverRoulette.module.css'

interface DiscoverRouletteProps {
  onPlay: (item: MediaItem) => void
  onSelectLibraryItem: (id: string) => void
}

export const DiscoverRoulette: React.FC<DiscoverRouletteProps> = ({ onPlay, onSelectLibraryItem }) => {
  const { user, catalog, diary, addToLibrary, userLibrary } = useAuth()
  const [filterType, setFilterType] = useState<'all' | 'movie' | 'book' | 'music' | 'game'>('all')
  const [isSpinning, setIsSpinning] = useState(false)
  const [resultItem, setResultItem] = useState<MediaItem | null>(null)
  
  // Rolling simulation values
  const [rollTitle, setRollTitle] = useState('THE ARCHIVE ORACLE')
  const spinIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current)
    }
  }, [])

  if (!user) return null

  const handleSpin = () => {
    if (isSpinning) return
    setResultItem(null)
    setIsSpinning(true)

    // Filter candidate items: catalog items matching selected type
    let candidates = catalog.filter(item => filterType === 'all' || item.type === filterType)

    if (candidates.length === 0) {
      setRollTitle("NO MATCHING ARCHIVES FOUND")
      setIsSpinning(false)
      return
    }

    // Smart filter: prioritize items the user has not logged/reviewed yet
    const loggedMediaIds = new Set(
      diary
        .filter(log => log.userId === user.username)
        .map(log => log.mediaId)
    )

    const unloggedCandidates = candidates.filter(item => !loggedMediaIds.has(item.id))
    
    // Fallback to all candidates if everything has already been logged
    const finalCandidates = unloggedCandidates.length > 0 ? unloggedCandidates : candidates

    let counter = 0
    const duration = 2000 // 2 seconds spin
    const intervalTime = 70 // Speed of changes

    spinIntervalRef.current = setInterval(() => {
      const tempItem = finalCandidates[Math.floor(Math.random() * finalCandidates.length)]
      setRollTitle(tempItem.title.toUpperCase())
      counter += intervalTime

      if (counter >= duration) {
        if (spinIntervalRef.current) clearInterval(spinIntervalRef.current)
        
        // Pick final item
        const chosen = finalCandidates[Math.floor(Math.random() * finalCandidates.length)]
        setResultItem(chosen)
        setRollTitle(chosen.title.toUpperCase())
        setIsSpinning(false)
      }
    }, intervalTime)
  }

  const getIcon = (type: 'movie' | 'book' | 'music' | 'game') => {
    switch (type) {
      case 'movie': return <Film size={12} />
      case 'book': return <BookOpen size={12} />
      case 'music': return <Disc size={12} />
      case 'game': return <Gamepad2 size={12} />
    }
  }

  const inLibrary = resultItem ? userLibrary.includes(resultItem.id) : false

  return (
    <div className={styles.rouletteBox}>
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h4>Discovery Roulette</h4>
          <p>Oracle selection from unreviewed files in catalog</p>
        </div>
        <div className={styles.helpIcon} title="Selects random media you haven't reviewed yet">
          <HelpCircle size={14} />
        </div>
      </div>

      {/* Categories selector */}
      <div className={styles.categoryRow}>
        {(['all', 'movie', 'book', 'music', 'game'] as const).map(t => (
          <button
            key={t}
            type="button"
            className={`${styles.catBtn} ${filterType === t ? styles.activeCat : ''}`}
            onClick={() => setFilterType(t)}
            disabled={isSpinning}
          >
            {t === 'all' ? 'All' : t === 'movie' ? 'Movie' : t === 'book' ? 'Book' : t === 'music' ? 'Audio' : 'Game'}
          </button>
        ))}
      </div>

      {/* Mechanical Spinning Cabinet */}
      <div className={`${styles.spinnerCabinet} ${isSpinning ? styles.cabinetSpinning : ''}`}>
        <div className={styles.metalFrameTop}></div>
        <div className={styles.cabinetScreen}>
          <div className={styles.tickerLine}></div>
          <span className={`${styles.tickerText} ${isSpinning ? styles.spinningText : ''}`}>
            {rollTitle}
          </span>
          <div className={styles.tickerLine}></div>
        </div>
        <div className={styles.metalFrameBottom}></div>
      </div>

      {/* Spin Control Button */}
      <button 
        type="button" 
        onClick={handleSpin} 
        className={styles.spinButton}
        disabled={isSpinning}
      >
        <span>{isSpinning ? 'SPINNING ARCHIVES...' : 'SPIN THE ARCHIVE'}</span>
      </button>

      {/* Landing results card */}
      {resultItem && (
        <div className={`${styles.resultCard} animate-pannon-reveal`}>
          <img src={resultItem.coverUrl} alt={resultItem.title} className={styles.resultCover} />
          <div className={styles.resultDetails}>
            <div className={styles.typeBadge}>
              {getIcon(resultItem.type)}
              <span>{resultItem.type}</span>
            </div>
            <h5 className={styles.resultTitle}>{resultItem.title}</h5>
            <p className={styles.resultCreator}>{resultItem.creator}</p>
            <p className={styles.resultDesc}>{resultItem.description}</p>

            <div className={styles.actionRow}>
              <button 
                type="button" 
                onClick={() => onPlay(resultItem)}
                className="btn-pannon-play"
                style={{ padding: '6px 12px', fontSize: '11px', flex: 1 }}
              >
                Launch File
              </button>
              
              {!inLibrary ? (
                <button 
                  type="button" 
                  onClick={() => addToLibrary(resultItem.id)}
                  className="btn-pannon-gold"
                  style={{ padding: '6px 12px', fontSize: '11px' }}
                >
                  + Library
                </button>
              ) : (
                <button 
                  type="button" 
                  onClick={() => {
                    onSelectLibraryItem(resultItem.id)
                  }}
                  className="btn-pannon-muted"
                  style={{ padding: '6px 12px', fontSize: '11px' }}
                >
                  Inspect
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
