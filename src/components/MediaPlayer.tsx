"use client"
import React, { useState, useEffect, useRef } from 'react'
import { MediaItem, useAuth } from '@/context/AuthContext'
import { X, Play, Pause, Volume2, SkipBack, SkipForward, ArrowLeft, ArrowRight, Type, Moon, Sun, Coffee, BookMarked, Settings, Subtitles, Gamepad2 } from 'lucide-react'
import SnakeGame from './SnakeGame'
import styles from './MediaPlayer.module.css'

interface MediaPlayerProps {
  item: MediaItem | null
  onClose: () => void
  onChangeItem?: (item: MediaItem) => void
}

// Sample text pages for book reader
const BOOK_PAGES = [
  {
    title: "Chapter 1: The Gathering Storm",
    text: "The sky above the port was the color of television, tuned to a dead channel. It was one of those quiet mornings where everything felt suspended. Ryland checked his instruments, his mind wandering back to the terminal. He could hear the hum of the cooling fans, a low drone that had become the soundtrack of his life on this remote outpost. The data packets were transferring at a crawl, but in a place like this, time was the only resource they had in abundance."
  },
  {
    title: "Chapter 1: The Gathering Storm (Continued)",
    text: "He pulled up the library catalogue. Centuries of human thought, digitized and stored on a drive no larger than his fingernail. He clicked on a folder labeled 'Pannon'. Inside, the collection was vast—movies they had watched back on Earth, albums that had long faded from the airwaves, books that had survived the digital migration. It was a homelab, a small pocket of culture orbiting a star that didn't know their names."
  },
  {
    title: "Chapter 2: The Signal",
    text: "By midday, the solar arrays were at peak efficiency. Ryland sat with a cup of synthesized coffee, reading William Gibson's old cyberpunk tales. The contrast was striking: reading about a neon-drenched sprawl while staring out at a barren, violet-tinted desert. Then, the console beeped. Not the standard telemetry alert, but a custom interrupt. A signal was incoming, routed directly through the encrypted homelab receiver. Someone was trying to stream."
  }
]

const getYouTubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/
  const match = url.match(regExp)
  return (match && match[2].length === 11) ? match[2] : null
}

const parseSoundCloudUrl = (url: string) => {
  if (!url) return null
  const clean = url.trim()
  // Check if it's an iframe code block
  if (clean.includes('<iframe') && clean.includes('src="')) {
    const match = clean.match(/src="([^"]+)"/)
    if (match && match[1]) {
      return match[1]
    }
  }
  // If it's already a w.soundcloud.com widget URL
  if (clean.includes('w.soundcloud.com/player')) {
    return clean
  }
  // If it's a standard SoundCloud track URL
  if (clean.includes('soundcloud.com')) {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(clean)}&color=%23d9a04a&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false`
  }
  return null
}

export default function MediaPlayer({ item, onClose, onChangeItem }: MediaPlayerProps) {
  const { user, bookBookmarks, saveBookBookmark, movieBookmarks, saveMovieBookmark, incrementPlaytime, catalog } = useAuth()
  
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  
  // Movie specific controls
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0)
  const [subtitles, setSubtitles] = useState<'off' | 'en' | 'es'>('off')
  const [showBookmarkPrompt, setShowBookmarkPrompt] = useState(false)
  const [savedMovieTime, setSavedMovieTime] = useState(0)

  // Book reader controls
  const [bookPage, setBookPage] = useState(0)
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans' | 'mono'>('serif')
  const [theme, setTheme] = useState<'dark' | 'sepia' | 'light'>('sepia')

  // Music controls
  const [volume, setVolume] = useState(0.8)

  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const progressInterval = useRef<NodeJS.Timeout | null>(null)

  // Increment simulated playtime every 10 seconds of active watching/reading/listening
  useEffect(() => {
    if (!item || !isPlaying || showBookmarkPrompt) return

    const playInterval = setInterval(() => {
      incrementPlaytime(item.id, 1) // Adds 1 minute of playtime/reading
    }, 10000)

    return () => clearInterval(playInterval)
  }, [item, isPlaying, showBookmarkPrompt])

  // Load bookmarks on media change
  useEffect(() => {
    if (!item) return
    setIsPlaying(true)
    setCurrentTime(0)

    const key = `${user?.username || 'anonymous'}_${item.id}`
    if (item.type === 'movie') {
      const saved = movieBookmarks[key]
      if (saved && saved.timestamp > 0) {
        setSavedMovieTime(saved.timestamp)
        setShowBookmarkPrompt(true)
        setIsPlaying(false) // Wait for prompt choice
      } else {
        setShowBookmarkPrompt(false)
      }
    } else if (item.type === 'book') {
      const saved = bookBookmarks[key]
      if (saved) {
        setBookPage(saved.page)
        setFontSize(saved.fontSize)
        setTheme(saved.theme)
      } else {
        setBookPage(0)
      }
    }
    
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
  }, [item, user])

  // Save movie bookmark periodically
  useEffect(() => {
    if (item?.type === 'movie' && isPlaying && videoRef.current) {
      const interval = setInterval(() => {
        if (videoRef.current) {
          saveMovieBookmark(item.id, videoRef.current.currentTime)
        }
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [item, isPlaying])

  // Sync video speed and play state
  useEffect(() => {
    if (!item) return

    if (item.type === 'movie' && videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed
      if (isPlaying && !showBookmarkPrompt) {
        videoRef.current.play().catch(() => setIsPlaying(false))
      } else {
        videoRef.current.pause()
      }
    } else if (item.type === 'music' && audioRef.current) {
      if (isPlaying && !parseSoundCloudUrl(item.streamUrl)) {
        audioRef.current.play().catch(() => setIsPlaying(false))
      } else {
        audioRef.current.pause()
      }
    }
  }, [isPlaying, item, playbackSpeed, showBookmarkPrompt])

  // Volume synchronization
  useEffect(() => {
    if (audioRef.current && item?.type === 'music') {
      audioRef.current.volume = volume
    }
  }, [volume, item])

  // Mock music timer fallback if audio tag has no duration (e.g. streaming URLs)
  useEffect(() => {
    if (item?.type === 'music' && isPlaying && !parseSoundCloudUrl(item.streamUrl)) {
      progressInterval.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (duration > 0) {
            if (prev >= duration) {
              setIsPlaying(false)
              return 0
            }
          } else {
            if (prev >= 180) {
              setIsPlaying(false)
              return 0
            }
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
  }, [item, isPlaying, duration])

  if (!item) return null

  // Handle movie bookmark prompt choices
  const handleResumeMovie = (resume: boolean) => {
    setShowBookmarkPrompt(false)
    setIsPlaying(true)
    if (videoRef.current) {
      if (resume) {
        videoRef.current.currentTime = savedMovieTime
      } else {
        videoRef.current.currentTime = 0
        saveMovieBookmark(item.id, 0)
      }
    }
  }

  // Handle Book page bookmarking
  const handleSaveBookBookmark = () => {
    saveBookBookmark(item.id, {
      page: bookPage,
      fontSize,
      theme,
      dateSaved: new Date().toISOString().split('T')[0]
    })
    alert(`Page ${bookPage + 1} bookmarked for ${user?.username}!`)
  }

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs === Infinity) return '0:00'
    const m = Math.floor(secs / 60)
    const s = Math.floor(secs % 60)
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  // Audio seekers & controllers
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && (duration > 0 || audioRef.current.duration > 0)) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const width = rect.width
      const percentage = clickX / width
      const activeDuration = duration || audioRef.current.duration || 180
      const targetTime = percentage * activeDuration
      audioRef.current.currentTime = targetTime
      setCurrentTime(targetTime)
    }
  }

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const width = rect.width
    const newVolume = Math.min(Math.max(clickX / width, 0), 1)
    setVolume(newVolume)
  }

  // Track switching helper
  const handleNextTrack = () => {
    if (!onChangeItem) return
    const musicItems = catalog.filter(x => x.type === 'music')
    if (musicItems.length <= 1) return
    const currentIndex = musicItems.findIndex(x => x.id === item.id)
    const nextIndex = (currentIndex + 1) % musicItems.length
    onChangeItem(musicItems[nextIndex])
  }

  const handlePrevTrack = () => {
    if (!onChangeItem) return
    const musicItems = catalog.filter(x => x.type === 'music')
    if (musicItems.length <= 1) return
    const currentIndex = musicItems.findIndex(x => x.id === item.id)
    const prevIndex = (currentIndex - 1 + musicItems.length) % musicItems.length
    onChangeItem(musicItems[prevIndex])
  }

  // --- 1. MOVIE STREAMER ---
  if (item.type === 'movie') {
    return (
      <div className={styles.videoOverlay}>
        <div className={styles.videoHeader}>
          <div>
            <h3>STREAMING FROM PANNON HOMELAB</h3>
            <h2>{item.title} ({item.year})</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        {showBookmarkPrompt ? (
          <div className={styles.promptOverlay}>
            <div className={`${styles.promptBox} pannon-card`}>
              <h3>Resume Playback?</h3>
              <p>You stopped watching this movie at <strong>{formatTime(savedMovieTime)}</strong>. Would you like to resume?</p>
              <div className={styles.promptBtns}>
                <button className="btn-pannon-play" onClick={() => handleResumeMovie(true)}>
                  Resume from {formatTime(savedMovieTime)}
                </button>
                <button className="btn-pannon-muted" onClick={() => handleResumeMovie(false)}>
                  Start Over
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className={styles.videoWrapper}>
          {getYouTubeId(item.streamUrl) ? (
            <iframe
              src={`https://www.youtube.com/embed/${getYouTubeId(item.streamUrl)}?autoplay=1&enablejsapi=1`}
              className={styles.videoElement}
              style={{ border: 'none', width: '100%', height: '100%', aspectRatio: '16/9' }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video
              ref={videoRef}
              src={item.streamUrl}
              className={styles.videoElement}
              controls
              autoPlay
              onTimeUpdate={(e) => setCurrentTime((e.target as HTMLVideoElement).currentTime)}
              onLoadedMetadata={(e) => setDuration((e.target as HTMLVideoElement).duration)}
            />
          )}
        </div>

        {/* Cinematic controls tray */}
        <div className={styles.cinematicControls}>
          <div className={styles.cinematicLeft}>
            <span>Speed:</span>
            <select 
              value={playbackSpeed} 
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className={styles.retroSelect}
            >
              <option value="0.5">0.5x</option>
              <option value="1.0">1.0x (Normal)</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="2.0">2.0x</option>
            </select>
          </div>

          <div className={styles.cinematicRight}>
            <Subtitles size={16} />
            <span>Subtitles:</span>
            <select 
              value={subtitles} 
              onChange={(e) => setSubtitles(e.target.value as any)}
              className={styles.retroSelect}
            >
              <option value="off">Off</option>
              <option value="en">English [CC]</option>
              <option value="es">Español</option>
            </select>
          </div>
        </div>
      </div>
    )
  }

  // --- 2. BOOK READER ---
  if (item.type === 'book') {
    const getThemeClass = () => {
      if (theme === 'sepia') return styles.sepiaTheme
      if (theme === 'light') return styles.lightTheme
      return styles.darkTheme
    }

    const getFontClass = () => {
      let fClass = ''
      if (fontFamily === 'sans') fClass = styles.fontSans
      else if (fontFamily === 'mono') fClass = styles.fontMono
      else fClass = styles.fontSerif

      if (fontSize === 'sm') return `${fClass} ${styles.fontSm}`
      if (fontSize === 'lg') return `${fClass} ${styles.fontLg}`
      return `${fClass} ${styles.fontMd}`
    }

    const totalWords = BOOK_PAGES.reduce((acc, curr) => acc + curr.text.split(' ').length, 0)

    return (
      <div className={`${styles.bookOverlay} ${getThemeClass()}`}>
        <div className={styles.bookHeader}>
          <div className={styles.bookMeta}>
            <span className={styles.bookTitle}>{item.title}</span>
            <span className={styles.bookAuthor}>Written by {item.creator}</span>
          </div>

          <div className={styles.bookControls}>
            {/* Font Family Selector */}
            <div className={styles.controlGroup}>
              <button 
                onClick={() => setFontFamily('serif')} 
                className={`${styles.controlBtn} ${fontFamily === 'serif' ? styles.activeControl : ''}`}
                title="Serif font"
              >
                Serif
              </button>
              <button 
                onClick={() => setFontFamily('sans')} 
                className={`${styles.controlBtn} ${fontFamily === 'sans' ? styles.activeControl : ''}`}
                title="Sans font"
              >
                Sans
              </button>
              <button 
                onClick={() => setFontFamily('mono')} 
                className={`${styles.controlBtn} ${fontFamily === 'mono' ? styles.activeControl : ''}`}
                title="Monospace font"
              >
                Mono
              </button>
            </div>

            {/* Font Size Selector */}
            <div className={styles.controlGroup}>
              <button onClick={() => setFontSize('sm')} className={`${styles.controlBtn} ${fontSize === 'sm' ? styles.activeControl : ''}`} title="Small text">
                A-
              </button>
              <button onClick={() => setFontSize('md')} className={`${styles.controlBtn} ${fontSize === 'md' ? styles.activeControl : ''}`} title="Normal text">
                A
              </button>
              <button onClick={() => setFontSize('lg')} className={`${styles.controlBtn} ${fontSize === 'lg' ? styles.activeControl : ''}`} title="Large text">
                A+
              </button>
            </div>

            {/* Themes */}
            <div className={styles.controlGroup}>
              <button onClick={() => setTheme('dark')} className={`${styles.controlBtn} ${theme === 'dark' ? styles.activeControl : ''}`} title="Dark Mode">
                <Moon size={14} />
              </button>
              <button onClick={() => setTheme('sepia')} className={`${styles.controlBtn} ${theme === 'sepia' ? styles.activeControl : ''}`} title="Sepia Paper">
                <Coffee size={14} />
              </button>
              <button onClick={() => setTheme('light')} className={`${styles.controlBtn} ${theme === 'light' ? styles.activeControl : ''}`} title="Light Mode">
                <Sun size={14} />
              </button>
            </div>

            <button onClick={handleSaveBookBookmark} className={styles.bookmarkActionBtn} title="Save bookmark">
              <BookMarked size={16} />
              <span>Save Bookmark</span>
            </button>

            <button className={styles.closeBtn} onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className={`${styles.bookBody} ${getFontClass()}`}>
          <div className={`${styles.bookPageCard} vintage-paper`}>
            <h3>{BOOK_PAGES[bookPage].title}</h3>
            <p>{BOOK_PAGES[bookPage].text}</p>
          </div>
        </div>

        <div className={styles.bookFooter}>
          <button 
            onClick={() => setBookPage(p => Math.max(0, p - 1))}
            disabled={bookPage === 0}
            className={styles.pageBtn}
          >
            <ArrowLeft size={14} />
            <span>Prev Page</span>
          </button>
          
          <div className={styles.bookStats}>
            <span className={styles.pageNum}>Page {bookPage + 1} of {BOOK_PAGES.length}</span>
            <span className={styles.wordCounter}>({totalWords} words catalogued)</span>
          </div>

          <button 
            onClick={() => setBookPage(p => Math.min(BOOK_PAGES.length - 1, p + 1))}
            disabled={bookPage === BOOK_PAGES.length - 1}
            className={styles.pageBtn}
          >
            <span>Next Page</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    )
  }

  // --- 3. MUSIC PLAYER (FLOATING / PERSISTENT TRAY) ---
  if (item.type === 'music') {
    const soundcloudUrl = parseSoundCloudUrl(item.streamUrl)

    return (
      <div className={`${styles.musicTray} pannon-card animate-pannon-reveal`} style={soundcloudUrl ? { height: '140px' } : undefined}>
        {soundcloudUrl ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
              <span style={{ fontSize: '11px', color: 'var(--pannon-gold)', fontFamily: 'var(--font-mono)' }}>SOUNDCLOUD INTEGRATION ACTIVE</span>
              <button className={styles.closeBtn} onClick={onClose} title="Stop player">
                <X size={14} />
              </button>
            </div>
            <iframe 
              width="100%" 
              height="80" 
              scrolling="no" 
              frameBorder="no" 
              allow="autoplay" 
              src={soundcloudUrl}
            ></iframe>
          </div>
        ) : (
          <>
            <audio 
              ref={audioRef}
              src={item.streamUrl} 
              onTimeUpdate={(e) => setCurrentTime((e.target as HTMLAudioElement).currentTime)}
              onLoadedMetadata={(e) => setDuration((e.target as HTMLAudioElement).duration)}
            />
            
            <div className={styles.musicInfo}>
              <div className={`${styles.vinylWrapper} ${isPlaying ? styles.rotating : ''}`}>
                <img src={item.coverUrl} alt={item.title} className={styles.vinylArt} />
                <div className={styles.vinylCenter}></div>
              </div>
              <div className={styles.musicTitles}>
                <h4>{item.title}</h4>
                <p>{item.creator}</p>
              </div>
            </div>

            <div className={styles.musicControls}>
              <div className={styles.controlButtons}>
                <button className={styles.subBtn} onClick={handlePrevTrack} title="Previous Track">
                  <SkipBack size={14} />
                </button>
                <button 
                  className={styles.playPauseBtn} 
                  onClick={() => setIsPlaying(!isPlaying)}
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                </button>
                <button className={styles.subBtn} onClick={handleNextTrack} title="Next Track">
                  <SkipForward size={14} />
                </button>
              </div>

              <div className={styles.progressBarWrapper}>
                <span className={styles.timeLabel}>{formatTime(currentTime)}</span>
                <div className={styles.progressTrack} onClick={handleProgressClick} title="Seek Progress">
                  <div 
                    className={styles.progressBar} 
                    style={{ width: `${(currentTime / (duration || 180)) * 100}%` }}
                  ></div>
                </div>
                <span className={styles.timeLabel}>{formatTime(duration || 180)}</span>
              </div>
            </div>

            {/* Live Audio Equalizer Waveform Animation */}
            <div className={styles.eqWave}>
              <div className={`${styles.eqBar} ${isPlaying ? styles.eqAnim1 : ''}`}></div>
              <div className={`${styles.eqBar} ${isPlaying ? styles.eqAnim2 : ''}`}></div>
              <div className={`${styles.eqBar} ${isPlaying ? styles.eqAnim3 : ''}`}></div>
              <div className={`${styles.eqBar} ${isPlaying ? styles.eqAnim4 : ''}`}></div>
              <div className={`${styles.eqBar} ${isPlaying ? styles.eqAnim1 : ''}`}></div>
            </div>

            <div className={styles.musicVolume}>
              <Volume2 size={14} className={styles.volIcon} />
              <div className={styles.volTrack} onClick={handleVolumeClick} title="Adjust Volume">
                <div className={styles.volBar} style={{ width: `${volume * 100}%` }}></div>
              </div>
              <button className={styles.closeBtn} onClick={onClose} title="Stop player">
                <X size={14} />
              </button>
            </div>
          </>
        )}
      </div>
    )
  }

  // --- 4. ARCADE GAME PLAYER ---
  if (item.type === 'game') {
    return (
      <div className={styles.gameOverlay}>
        <div className={styles.gameHeader}>
          <div className={styles.gameMeta}>
            <h3>PANNON ARCHIVE ARCADE</h3>
            <h2>{item.title}</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className={styles.gameWrapper}>
          {item.streamUrl === 'snake-arcade' ? (
            <SnakeGame />
          ) : (
            <div className={`${styles.mockGameCard} pannon-card`}>
              <Gamepad2 size={48} className={styles.gamepadIcon} />
              <h3>LAUNCH {item.title.toUpperCase()}</h3>
              <p>Hades II streaming file launcher placeholder. Launching local executable ROM or executable files.</p>
              <button className="btn-pannon-play" style={{ marginTop: '16px' }}>
                Launch Local Streamer
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return null
}
