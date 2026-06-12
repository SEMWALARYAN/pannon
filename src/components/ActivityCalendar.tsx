"use client"
import React, { useMemo, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import styles from './ActivityCalendar.module.css'

export const ActivityCalendar: React.FC = () => {
  const { user, diary } = useAuth()
  const [filterMode, setFilterMode] = useState<'all' | 'mine'>('all')
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null)

  // Get last 30 days starting from today in local time
  const dates = useMemo(() => {
    const list = []
    const today = new Date()
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(today.getDate() - i)
      const dateString = d.toISOString().split('T')[0]
      list.push({
        dateString,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      })
    }
    return list
  }, [])

  // Map counts per day based on filter mode
  const activityMap = useMemo(() => {
    const map: Record<string, number> = {}

    // Initialize map for the past 30 days
    dates.forEach(d => {
      map[d.dateString] = 0
    })

    // Count logs in diary
    diary.forEach(log => {
      const isMine = user && log.userId === user.username
      const shouldCount = filterMode === 'all' || (filterMode === 'mine' && isMine)
      
      if (shouldCount && map[log.loggedAt] !== undefined) {
        map[log.loggedAt] += 1
      }
    })

    return map
  }, [user, diary, dates, filterMode])

  const totalLogs = useMemo(() => {
    return Object.values(activityMap).reduce((sum, val) => sum + val, 0)
  }, [activityMap])

  if (!user) {
    return null
  }

  return (
    <div className={styles.calendarContainer}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h4 className={styles.title}>System Log ledger</h4>
          <p className={styles.subtitle}>
            {filterMode === 'all' 
              ? 'Shared network contributions across all members' 
              : 'Your personal diary catalog logs'}
          </p>
        </div>
        
        <div className={styles.controlPanel}>
          <div className={styles.toggleGroup}>
            <button 
              className={`${styles.toggleBtn} ${filterMode === 'all' ? styles.activeToggle : ''}`}
              onClick={() => setFilterMode('all')}
            >
              All Members
            </button>
            <button 
              className={`${styles.toggleBtn} ${filterMode === 'mine' ? styles.activeToggle : ''}`}
              onClick={() => setFilterMode('mine')}
            >
              My Diary
            </button>
          </div>
          <div className={styles.statsCount}>
            <span className={styles.totalNum}>{totalLogs}</span>
            <span className={styles.totalLabel}>LOGS</span>
          </div>
        </div>
      </div>

      <div className={styles.gridWrapper}>
        <div className={styles.grid}>
          {dates.map(({ dateString, label }) => {
            const count = activityMap[dateString] || 0
            let levelClass = styles.level0
            if (count === 1) levelClass = styles.level1
            else if (count === 2) levelClass = styles.level2
            else if (count >= 3) levelClass = styles.level3

            return (
              <div
                key={dateString}
                className={`${styles.cell} ${levelClass}`}
                onMouseEnter={() => setHoveredDay({ date: label, count })}
                onMouseLeave={() => setHoveredDay(null)}
              />
            )
          })}
        </div>

        {/* Hover info tooltip */}
        <div className={styles.tooltipContainer}>
          {hoveredDay ? (
            <span className={styles.tooltipText}>
              <strong>{hoveredDay.count}</strong> {hoveredDay.count === 1 ? 'log' : 'logs'} on {hoveredDay.date}
            </span>
          ) : (
            <span className={styles.tooltipPlaceholder}>Hover over cells to review activity density</span>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className={styles.legend}>
        <span>Less Logs</span>
        <div className={`${styles.legendCell} ${styles.level0}`} />
        <div className={`${styles.legendCell} ${styles.level1}`} />
        <div className={`${styles.legendCell} ${styles.level2}`} />
        <div className={`${styles.legendCell} ${styles.level3}`} />
        <span>More Logs</span>
      </div>
    </div>
  )
}
