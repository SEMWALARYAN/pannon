"use client"
import React from 'react'
import { MediaItem } from '@/context/AuthContext'
import { Play, BookOpen, Headphones, Plus, Info, Tag } from 'lucide-react'
import styles from './MediaCard.module.css'

interface MediaCardProps {
  item: MediaItem
  onPlay: (item: MediaItem) => void
  onLog: (item: MediaItem) => void
  onShowInfo: (item: MediaItem) => void
}

export default function MediaCard({ item, onPlay, onLog, onShowInfo }: MediaCardProps) {
  const getPlayIcon = () => {
    switch (item.type) {
      case 'movie': return <Play size={14} fill="currentColor" />
      case 'book': return <BookOpen size={14} />
      case 'music': return <Headphones size={14} />
    }
  }

  const getPlayLabel = () => {
    switch (item.type) {
      case 'movie': return 'Stream'
      case 'book': return 'Read'
      case 'music': return 'Listen'
    }
  }

  return (
    <div className="library-card animate-typewriter" style={{ height: '100%' }}>
      <div className={styles.coverWrapper}>
        <img src={item.coverUrl} alt={item.title} className={styles.coverImg} />
        <div className={styles.overlay}>
          <div className={styles.overlayButtons}>
            <button 
              onClick={() => onPlay(item)} 
              className={`${styles.actionBtn} ${styles.playBtn}`}
              title={getPlayLabel()}
            >
              {getPlayIcon()}
              <span>{getPlayLabel()}</span>
            </button>
            
            <button 
              onClick={() => onLog(item)} 
              className={`${styles.actionBtn} ${styles.logBtn}`}
              title="Log activity"
            >
              <Plus size={14} />
              <span>Log</span>
            </button>

            <button 
              onClick={() => onShowInfo(item)} 
              className={`${styles.actionBtn} ${styles.infoBtn}`}
              title="View Info"
            >
              <Info size={14} />
              <span>Info</span>
            </button>
          </div>
        </div>
        
        <span className={`stamp-badge ${styles.typeBadge} ${styles[item.type]}`}>
          {item.type}
        </span>
      </div>

      <div className={styles.info}>
        <h3 className={styles.title} onClick={() => onShowInfo(item)}>
          {item.title}
        </h3>
        <p className={styles.creator}>{item.creator}</p>
        
        <div className={styles.tagsRow}>
          {item.tags.slice(0, 2).map((tag) => (
            <span key={tag} className={styles.tagLabel}>
              #{tag}
            </span>
          ))}
        </div>

        <div className={styles.meta}>
          <span className={styles.year}>[{item.year}]</span>
          <span className={styles.genre}>{item.genre}</span>
        </div>
      </div>
    </div>
  )
}
