"use client"
import React, { useRef } from 'react'
import { MediaItem } from '@/context/AuthContext'
import { ChevronLeft, ChevronRight, Play, Eye, Film, BookOpen, Disc, Gamepad2 } from 'lucide-react'
import styles from './MediaCarousel.module.css'

interface MediaCarouselProps {
  title: string
  items: MediaItem[]
  onSelect: (id: string) => void
  onPlay: (item: MediaItem) => void
}

export const MediaCarousel: React.FC<MediaCarouselProps> = ({ title, items, onSelect, onPlay }) => {
  const rowRef = useRef<HTMLDivElement>(null)

  const handleScroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current
      const scrollOffset = clientWidth * 0.7 // scroll 70% of viewport width
      const targetScroll = direction === 'left' ? scrollLeft - scrollOffset : scrollLeft + scrollOffset
      
      rowRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      })
    }
  }

  const getMediaIcon = (type: 'movie' | 'book' | 'music' | 'game') => {
    switch (type) {
      case 'movie': return <Film size={12} />
      case 'book': return <BookOpen size={12} />
      case 'music': return <Disc size={12} />
      case 'game': return <Gamepad2 size={12} />
    }
  }

  if (items.length === 0) return null

  return (
    <div className={styles.carouselContainer}>
      <div className={styles.carouselHeader}>
        <h3 className={styles.carouselTitle}>{title}</h3>
        <span className={styles.carouselCount}>({items.length} items)</span>
      </div>

      <div className={styles.wrapper}>
        {/* Left Arrow */}
        <button 
          type="button" 
          className={`${styles.arrowBtn} ${styles.leftArrow}`} 
          onClick={() => handleScroll('left')}
          aria-label="Scroll left"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Scrollable Row */}
        <div className={styles.scrollRow} ref={rowRef}>
          {items.map((item) => (
            <div 
              key={item.id} 
              className={`${styles.carouselCard} pannon-card`}
              onClick={() => onSelect(item.id)}
            >
              <div className={styles.coverWrapper}>
                <img src={item.coverUrl} alt={item.title} className={styles.coverImg} />
                
                {/* Hover overlay details */}
                <div className={styles.hoverOverlay}>
                  <div className={styles.overlayType}>
                    {getMediaIcon(item.type)}
                    <span>{item.type}</span>
                  </div>
                  <h4 className={styles.overlayTitle}>{item.title}</h4>
                  <p className={styles.overlayCreator}>{item.creator}</p>
                  
                  <div className={styles.overlayActions} onClick={(e) => e.stopPropagation()}>
                    <button 
                      type="button"
                      onClick={() => onPlay(item)}
                      className="btn-pannon-play"
                      style={{ padding: '6px', minWidth: '32px', borderRadius: '50%' }}
                      title="Stream / Play Now"
                    >
                      <Play size={12} fill="currentColor" />
                    </button>
                    <button 
                      type="button"
                      onClick={() => onSelect(item.id)}
                      className="btn-pannon-gold"
                      style={{ padding: '6px', minWidth: '32px', borderRadius: '50%' }}
                      title="View Details"
                    >
                      <Eye size={12} />
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Fallback metadata text below card */}
              <div className={styles.cardInfo}>
                <h5 className={styles.cardTitle}>{item.title}</h5>
                <p className={styles.cardCreator}>{item.creator}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button 
          type="button" 
          className={`${styles.arrowBtn} ${styles.rightArrow}`} 
          onClick={() => handleScroll('right')}
          aria-label="Scroll right"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  )
}
