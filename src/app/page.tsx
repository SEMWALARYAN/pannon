"use client"
import React, { useState } from 'react'
import { useAuth, MediaItem, DiaryLog } from '@/context/AuthContext'
import LoginPage from './login/page'
import Navbar from '@/components/Navbar'
import LogMediaModal from '@/components/LogMediaModal'
import UploadMediaModal from '@/components/UploadMediaModal'
import MediaPlayer from '@/components/MediaPlayer'
import { ActivityCalendar } from '@/components/ActivityCalendar'
import { DiscoverRoulette } from '@/components/DiscoverRoulette'
import { MediaCarousel } from '@/components/MediaCarousel'
import { Star, Heart, Calendar, Plus, Library, Film, Disc, BookOpen, Search, LogOut, Trash2, ArrowUpRight, MessageSquare, ThumbsUp, ThumbsDown, Clock, FolderPlus, Grid, User, X, Gamepad2, Edit3, ArrowLeft } from 'lucide-react'
import styles from './page.module.css'

export default function Home() {
  const { 
    user, 
    catalog, 
    uploadMedia,
    updateMedia,
    deleteMedia, 
    userLibrary, 
    addToLibrary, 
    removeFromLibrary,
    customCollections,
    createCollection,
    addMediaToCollection,
    removeMediaFromCollection,
    playtimes,
    diary, 
    addLog, 
    deleteLog 
  } = useAuth()
  
  // Navigation
  const [activeTab, setActiveTab] = useState<'catalog' | 'library' | 'community'>('catalog')
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'movie' | 'book' | 'music' | 'game'>('all')

  // Search in Shared Catalog
  const [searchQuery, setSearchQuery] = useState('')

  // Library states
  const [selectedLibraryMediaId, setSelectedLibraryMediaId] = useState<string | null>(null)
  const [newCollectionName, setNewCollectionName] = useState('')
  const [selectedShelfForMedia, setSelectedShelfForMedia] = useState('')

  // Modals / Players State
  const [isLogModalOpen, setIsLogModalOpen] = useState(false)
  const [preselectedLogItem, setPreselectedLogItem] = useState<MediaItem | null>(null)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [editingMediaItem, setEditingMediaItem] = useState<MediaItem | null>(null)
  
  const [activePlaybackItem, setActivePlaybackItem] = useState<MediaItem | null>(null)

  // Auth Guard
  if (!user) {
    return <LoginPage />
  }

  // Filter Catalog dynamically
  const filteredCatalog = catalog.filter((item) => {
    const matchesType = catalogFilter === 'all' || item.type === catalogFilter
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.genre.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesType && matchesSearch
  })

  // Get Media details helper
  const getMediaDetails = (mediaId: string): MediaItem | undefined => {
    return catalog.find(item => item.id === mediaId)
  }

  // Get Playtime helper
  const getPlaytimeText = (mediaId: string) => {
    const key = `${user.username}_${mediaId}`
    const minutes = playtimes[key] || 0
    if (minutes === 0) return 'Never Played'
    const hrs = (minutes / 60).toFixed(1)
    return `${hrs} hrs logged`
  }

  const handleOpenLogWithItem = (item: MediaItem) => {
    setPreselectedLogItem(item)
    setIsLogModalOpen(true)
  }

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCollectionName.trim()) return
    createCollection(newCollectionName.trim())
    setNewCollectionName('')
  }

  const handleAddMediaToCollection = (shelf: string, mediaId: string) => {
    if (!shelf) return
    addMediaToCollection(shelf, mediaId)
    setSelectedShelfForMedia('')
  }

  // Statistics for active user
  const totalUserPlaytimeMinutes = Object.keys(playtimes)
    .filter(key => key.startsWith(`${user.username}_`))
    .reduce((sum, key) => sum + playtimes[key], 0)
  
  const totalUserPlaytimeHours = (totalUserPlaytimeMinutes / 60).toFixed(1)

  const selectedMedia = selectedLibraryMediaId ? getMediaDetails(selectedLibraryMediaId) : null
  const selectedMediaPlaytime = selectedMedia ? getPlaytimeText(selectedMedia.id) : ''

  // Reviews on selected media
  const mediaReviews = selectedMedia 
    ? diary.filter(log => log.mediaId === selectedMedia.id)
    : []
  
  const userPersonalReview = selectedMedia
    ? diary.find(log => log.mediaId === selectedMedia.id && log.userId === user.username)
    : null

  const otherUsersReviews = selectedMedia
    ? diary.filter(log => log.mediaId === selectedMedia.id && log.userId !== user.username)
    : []

  const getMediaIcon = (type: 'movie' | 'book' | 'music' | 'game') => {
    switch(type) {
      case 'movie': return <Film size={12} />
      case 'book': return <BookOpen size={12} />
      case 'music': return <Disc size={12} />
      case 'game': return <Gamepad2 size={12} />
    }
  }

  // Map user library item IDs to objects
  const userLibraryItems = userLibrary
    .map(id => getMediaDetails(id))
    .filter((item): item is MediaItem => !!item)

  return (
    <div className={styles.appContainer}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className={styles.mainContent}>
        
        {/* --- 1. SHARED CATALOG VIEW --- */}
        {activeTab === 'catalog' && (
          <div className="animate-pannon-reveal">
            <div className={styles.storeHeader}>
              <div className={styles.storeTitleBlock}>
                <h2>SHARED ARCHIVE CATALOG</h2>
                <p>Browse self-hosted media uploaded by your family and friends</p>
              </div>

              {/* Instant Search input */}
              <div className={styles.searchWrapper}>
                <Search size={14} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search titles, directors, artists..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pannon-input"
                  style={{ paddingLeft: '32px', width: '100%' }}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className={styles.clearSearchBtn}>
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className={styles.storeFilterRow}>
              <div className={styles.storeCategories}>
                {(['all', 'movie', 'book', 'music', 'game'] as const).map((filter) => (
                  <button
                    key={filter}
                    className={`${styles.storeFilterBtn} ${catalogFilter === filter ? styles.activeStoreFilter : ''}`}
                    onClick={() => setCatalogFilter(filter)}
                  >
                    {filter === 'all' ? 'All Media' : filter === 'movie' ? 'Movies' : filter === 'book' ? 'Books' : filter === 'music' ? 'Music' : 'Games'}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => {
                  setEditingMediaItem(null)
                  setIsUploadModalOpen(true)
                }} 
                className="btn-pannon-play"
              >
                <Plus size={16} />
                <span>Upload Media</span>
              </button>
            </div>

            {/* Catalog Split Layout (Grid + Discover Roulette Sidebar) */}
            <div className={styles.catalogLayoutWrapper}>
              <div className={styles.catalogGrid}>
                {filteredCatalog.map((item) => {
                  const inLibrary = userLibrary.includes(item.id)
                  return (
                    <div key={item.id} className={`${styles.catalogCard} pannon-card`}>
                      <div className={styles.cardCoverWrapper}>
                        <img src={item.coverUrl} alt={item.title} className={styles.cardCoverImg} />
                        <span className={`pannon-badge ${styles.cardTypeBadge}`}>{item.type}</span>
                      </div>

                      <div className={styles.cardInfo}>
                        <h4 className={styles.cardTitle}>{item.title}</h4>
                        <p className={styles.cardCreator}>{item.creator}</p>
                        
                        <div className={styles.cardMeta}>
                          <span>{item.year}</span>
                          <span>•</span>
                          <span>{item.genre}</span>
                        </div>

                        <div className={styles.cardDescription}>
                          {item.description}
                        </div>

                        <div className={styles.cardUploader}>
                          Uploaded by: <strong>@{item.uploadedBy}</strong>
                        </div>

                        <div className={styles.cardButtons}>
                          {inLibrary ? (
                            <button 
                              className="btn-pannon-muted" 
                              style={{ flex: 1, padding: '6px' }}
                              onClick={() => {
                                setActiveTab('library')
                                setSelectedLibraryMediaId(item.id)
                              }}
                            >
                              In Library
                            </button>
                          ) : (
                            <button 
                              className="btn-pannon-gold" 
                              style={{ flex: 1, padding: '6px' }}
                              onClick={() => addToLibrary(item.id)}
                            >
                              + Add to Library
                            </button>
                          )}

                          {/* Edit Button */}
                          <button 
                            className="btn-pannon-muted"
                            style={{ padding: '6px' }}
                            onClick={() => {
                              setEditingMediaItem(item)
                              setIsUploadModalOpen(true)
                            }}
                            title="Edit Media Info"
                          >
                            <Edit3 size={14} />
                          </button>

                          {/* Delete Button */}
                          <button 
                            className="btn-pannon-muted"
                            style={{ padding: '6px', borderColor: 'var(--pannon-error)', color: 'var(--pannon-error)' }}
                            onClick={() => {
                              if (confirm(`Are you sure you want to permanently delete "${item.title}" from the shared catalog?`)) {
                                deleteMedia(item.id)
                              }
                            }}
                            title="Delete Media"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {filteredCatalog.length === 0 && (
                  <div className={styles.emptyCatalogMsg}>
                    No files match search filters. Check typos or click "Upload Media" to add your own files.
                  </div>
                )}
              </div>

              {/* Unique Discover Roulette Widget Cabinet */}
              <div className={styles.catalogSidebar}>
                <DiscoverRoulette 
                  onPlay={(item) => setActivePlaybackItem(item)}
                  onSelectLibraryItem={(id) => {
                    setActiveTab('library')
                    setSelectedLibraryMediaId(id)
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* --- 2. LIBRARY VIEW (PANNON VAULT) --- */}
        {activeTab === 'library' && (
          <div className={`${styles.libraryLayout} animate-pannon-reveal`}>
            {/* Sidebar lists shelves */}
            <div className={`${styles.librarySidebar} pannon-card`}>
              <div className={styles.sidebarHeader}>
                <h3>MY COLLECTION</h3>
              </div>

              <div className={styles.sidebarScrollable}>
                {/* 2.1 Default Shelves (Favorites, Backlog, etc.) */}
                {Object.keys(customCollections).map((shelfName) => {
                  const mediaIds = customCollections[shelfName] || []
                  return (
                    <div key={shelfName} className={styles.sidebarShelf}>
                      <div className={styles.shelfTitle}>
                        <span>{shelfName}</span>
                        <span className={styles.shelfCount}>({mediaIds.length})</span>
                      </div>
                      
                      <div className={styles.shelfItems}>
                        {mediaIds.map((id) => {
                          const item = getMediaDetails(id)
                          if (!item) return null
                          return (
                            <button
                              key={id}
                              className={`${styles.sidebarItemBtn} ${selectedLibraryMediaId === id ? styles.activeSidebarItem : ''}`}
                              onClick={() => setSelectedLibraryMediaId(id)}
                            >
                              {getMediaIcon(item.type)}
                              <span>{item.title}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}

                {/* 2.2 Uncategorized / All library items */}
                <div className={styles.sidebarShelf}>
                  <div className={styles.shelfTitle}>
                    <span>All My Media</span>
                    <span className={styles.shelfCount}>({userLibrary.length})</span>
                  </div>
                  <div className={styles.shelfItems}>
                    {userLibrary.map((id) => {
                      const item = getMediaDetails(id)
                      if (!item) return null
                      return (
                        <button
                          key={id}
                          className={`${styles.sidebarItemBtn} ${selectedLibraryMediaId === id ? styles.activeSidebarItem : ''}`}
                          onClick={() => setSelectedLibraryMediaId(id)}
                        >
                          {getMediaIcon(item.type)}
                          <span>{item.title}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Sidebar bottom panel */}
              <div className={styles.sidebarFooter}>
                <form onSubmit={handleCreateCollection} className={styles.createCollectionForm}>
                  <input
                    type="text"
                    placeholder="New Collection Name..."
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                    className="pannon-input"
                    style={{ fontSize: '11px', padding: '6px' }}
                  />
                  <button type="submit" className="btn-pannon-gold" style={{ padding: '6px 10px' }}>
                    Create
                  </button>
                </form>

                <button 
                  onClick={() => {
                    setEditingMediaItem(null)
                    setIsUploadModalOpen(true)
                  }} 
                  className={`${styles.addMediaFooterBtn} btn-pannon-muted`}
                >
                  <Plus size={14} />
                  <span>Add a Custom File</span>
                </button>
              </div>
            </div>

            {/* Center client detailed view */}
            <div className={`${styles.libraryContent} pannon-card`}>
              {selectedMedia ? (
                <div className={styles.mediaDetailsWrapper}>
                  
                  {/* Hero Banner Header */}
                  <div className={styles.mediaHero} style={{ backgroundImage: `linear-gradient(to bottom, rgba(7, 7, 9, 0.4) 0%, rgba(14, 16, 19, 0.95) 90%), url(${selectedMedia.coverUrl})` }}>
                    <div className={styles.mediaHeroLeft}>
                      <img src={selectedMedia.coverUrl} alt={selectedMedia.title} className={styles.mediaHeroCover} />
                      <div className={styles.mediaHeroInfo}>
                        <h2>{selectedMedia.title}</h2>
                        <p>{selectedMedia.creator} • {selectedMedia.year}</p>
                        
                        <div className={styles.heroBadges}>
                          <span className="pannon-badge">{selectedMedia.type}</span>
                          <span className="pannon-badge">{selectedMedia.genre}</span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.mediaHeroButtons} style={{ flexDirection: 'row', gap: '8px', flexWrap: 'wrap' }}>
                      <button 
                        onClick={() => setSelectedLibraryMediaId(null)}
                        className="btn-pannon-muted"
                        style={{ padding: '12px 18px', fontSize: '14px', border: '1px solid var(--pannon-gold)', color: 'var(--pannon-gold)' }}
                      >
                        <ArrowLeft size={14} style={{ marginRight: '6px' }} />
                        Return to Shelves
                      </button>

                      <button 
                        onClick={() => setActivePlaybackItem(selectedMedia)}
                        className="btn-pannon-play"
                        style={{ padding: '12px 24px', fontSize: '14px' }}
                      >
                        {selectedMedia.type === 'movie' ? 'Watch Movie' : selectedMedia.type === 'book' ? 'Read Book' : selectedMedia.type === 'music' ? 'Listen Track' : 'Play Game'}
                      </button>

                      <button 
                        onClick={() => {
                          setEditingMediaItem(selectedMedia)
                          setIsUploadModalOpen(true)
                        }}
                        className="btn-pannon-gold"
                        style={{ padding: '12px 18px', fontSize: '14px' }}
                      >
                        <Edit3 size={14} style={{ marginRight: '6px' }} />
                        Edit Details
                      </button>

                      <button 
                        onClick={() => {
                          if (confirm(`Are you sure you want to permanently delete "${selectedMedia.title}" from the entire catalog?`)) {
                            deleteMedia(selectedMedia.id)
                            setSelectedLibraryMediaId(null)
                          }
                        }}
                        className="btn-pannon-muted"
                        style={{ padding: '12px 18px', fontSize: '14px', border: '1px solid var(--pannon-error)', color: 'var(--pannon-error)' }}
                      >
                        <Trash2 size={14} style={{ marginRight: '6px' }} />
                        Delete Media
                      </button>

                      <button 
                        onClick={() => {
                          removeFromLibrary(selectedMedia.id)
                          setSelectedLibraryMediaId(null)
                        }}
                        className="btn-pannon-muted"
                        style={{ padding: '12px 18px', fontSize: '14px' }}
                      >
                        Remove Library Link
                      </button>
                    </div>
                  </div>

                  {/* Playtime stats bar */}
                  <div className={styles.statsBar}>
                    <div className={styles.statBox}>
                      <Clock size={16} />
                      <div className={styles.statBoxText}>
                        <span className={styles.statBoxVal}>{selectedMediaPlaytime}</span>
                        <span className={styles.statBoxLabel}>Simulated Experience Time</span>
                      </div>
                    </div>

                    <div className={styles.statBox}>
                      <FolderPlus size={16} />
                      <div className={styles.statBoxText}>
                        <select
                           value={selectedShelfForMedia}
                           onChange={(e) => handleAddMediaToCollection(e.target.value, selectedMedia.id)}
                           className={styles.shelfSelectorSelect}
                        >
                          <option value="" disabled>Add to collection...</option>
                          {Object.keys(customCollections).map(shelf => (
                            <option key={shelf} value={shelf}>{shelf}</option>
                          ))}
                        </select>
                        <span className={styles.statBoxLabel}>Manage Shelves</span>
                      </div>
                    </div>
                  </div>

                  {/* Detail text columns */}
                  <div className={styles.mediaBodyColumns}>
                    {/* Left Column */}
                    <div className={styles.bodyColumnLeft}>
                      <div className={styles.descriptionBox}>
                        <h3>SYNOPSIS / METADATA</h3>
                        <p>{selectedMedia.description}</p>
                        <div className={styles.uploaderCredit}>
                          File source uploaded by user: <strong>@{selectedMedia.uploadedBy}</strong>
                        </div>
                      </div>

                      {/* Reviews Box */}
                      <div className={styles.reviewsBox}>
                        <div className={styles.reviewsHeader}>
                          <h3>USER CRITIQUES</h3>
                          <button onClick={() => handleOpenLogWithItem(selectedMedia)} className="btn-pannon-gold" style={{ fontSize: '11px', padding: '6px 12px' }}>
                            {userPersonalReview ? 'Edit My Review' : 'Write Review'}
                          </button>
                        </div>

                        {/* Personal Review */}
                        {userPersonalReview && (
                          <div className={`${styles.personalReviewCard} pannon-card`}>
                            <div className={styles.reviewAuthorRow}>
                              <div className={styles.recommendThumb}>
                                {userPersonalReview.recommended ? (
                                  <div className={styles.yesThumb}><ThumbsUp size={16} fill="currentColor" /> RECOMMENDED</div>
                                ) : (
                                  <div className={styles.noThumb}><ThumbsDown size={16} fill="currentColor" /> NOT RECOMMENDED</div>
                                )}
                              </div>
                              <span className={styles.reviewDate}>You reviewed on {userPersonalReview.loggedAt}</span>
                            </div>
                            <p className={styles.reviewContent}>"{userPersonalReview.review}"</p>
                          </div>
                        )}

                        {/* Friends Reviews */}
                        <div className={styles.otherReviews}>
                          {otherUsersReviews.map(log => (
                            <div key={log.id} className={`${styles.otherReviewCard} pannon-card`}>
                              <div className={styles.reviewAuthorRow}>
                                <span className={styles.otherUsername}>@{log.userId}</span>
                                <div className={styles.recommendThumb}>
                                  {log.recommended ? (
                                    <div className={styles.yesThumb}><ThumbsUp size={12} fill="currentColor" /></div>
                                  ) : (
                                    <div className={styles.noThumb}><ThumbsDown size={12} fill="currentColor" /></div>
                                  )}
                                </div>
                                <span className={styles.reviewDate}>{log.loggedAt}</span>
                              </div>
                              <p className={styles.reviewContent}>"{log.review}"</p>
                            </div>
                          ))}

                          {otherUsersReviews.length === 0 && !userPersonalReview && (
                            <p className={styles.noReviewsMsg}>No reviews submitted yet. Be the first to share your thoughts!</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className={styles.bodyColumnRight}>
                      <div className={`${styles.detailSidebarBox} pannon-card`}>
                        <h4>Classification Tags</h4>
                        <div className={styles.tagsContainer}>
                          {selectedMedia.tags.map(tag => (
                            <span key={tag} className="pannon-badge">#{tag}</span>
                          ))}
                        </div>
                      </div>

                      <div className={`${styles.detailSidebarBox} pannon-card`}>
                        <h4>Technical Specs</h4>
                        <div className={styles.specsList}>
                          <div className={styles.specItem}>
                            <span>Year:</span>
                            <span>{selectedMedia.year}</span>
                          </div>
                          <div className={styles.specItem}>
                            <span>Genre:</span>
                            <span>{selectedMedia.genre}</span>
                          </div>
                          {selectedMedia.pages && (
                            <div className={styles.specItem}>
                              <span>Length:</span>
                              <span>{selectedMedia.pages} Pages</span>
                            </div>
                          )}
                          {selectedMedia.duration && (
                            <div className={styles.specItem}>
                              <span>Duration:</span>
                              <span>{selectedMedia.duration}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty Library state: render Library metrics Dashboard (Integrates Sliding Card Shelves) */
                <div className={styles.emptyLibraryState}>
                  <div className={styles.libraryDashboard}>
                    <h2>YOUR PANNON VAULT OVERVIEW</h2>
                    <p style={{ marginBottom: '24px' }}>Click any card below to launch its reader/player cabinet and inspect metadata details.</p>

                    <div className={styles.statsOverviewRow}>
                      <div className={`${styles.overviewCard} pannon-card`}>
                        <h3>TOTAL ARCHIVE ITEMS</h3>
                        <span className={styles.overviewVal}>{userLibrary.length}</span>
                        <p>Files imported into shelves</p>
                      </div>

                      <div className={`${styles.overviewCard} pannon-card`}>
                        <h3>EXPERIENCE HOURS</h3>
                        <span className={styles.overviewVal}>{totalUserPlaytimeHours}</span>
                        <p>Hours logged across catalog</p>
                      </div>
                    </div>

                    {/* --- SMOOTH SLIDING LIBRARY CARD CAROUSELS --- */}
                    <div className={styles.carouselsBlock}>
                      {/* 1. Custom User shelves rows */}
                      {Object.keys(customCollections).map(shelfName => {
                        const shelfMediaIds = customCollections[shelfName] || []
                        const shelfItems = shelfMediaIds
                          .map(id => getMediaDetails(id))
                          .filter((item): item is MediaItem => !!item)
                        
                        return (
                          <MediaCarousel 
                            key={shelfName}
                            title={`${shelfName.toUpperCase()} SHELF`}
                            items={shelfItems}
                            onSelect={setSelectedLibraryMediaId}
                            onPlay={setActivePlaybackItem}
                          />
                        )
                      })}

                      {/* 2. Default Media Drawer sliders */}
                      <MediaCarousel 
                        title="MY MOVIES DRAWER"
                        items={userLibraryItems.filter(item => item.type === 'movie')}
                        onSelect={setSelectedLibraryMediaId}
                        onPlay={setActivePlaybackItem}
                      />

                      <MediaCarousel 
                        title="MY BOOKS DRAWER"
                        items={userLibraryItems.filter(item => item.type === 'book')}
                        onSelect={setSelectedLibraryMediaId}
                        onPlay={setActivePlaybackItem}
                      />

                      <MediaCarousel 
                        title="MY AUDIO DRAWER"
                        items={userLibraryItems.filter(item => item.type === 'music')}
                        onSelect={setSelectedLibraryMediaId}
                        onPlay={setActivePlaybackItem}
                      />

                      <MediaCarousel 
                        title="MY GAMES CABINET"
                        items={userLibraryItems.filter(item => item.type === 'game')}
                        onSelect={setSelectedLibraryMediaId}
                        onPlay={setActivePlaybackItem}
                      />
                    </div>

                    <div className={styles.catalogLinkPromo} style={{ marginTop: '36px' }}>
                      <h4>Shelves looking a bit lean?</h4>
                      <p>Browse self-hosted media uploaded by other housemates in the shared archive.</p>
                      <button onClick={() => setActiveTab('catalog')} className="btn-pannon-gold" style={{ marginTop: '12px' }}>
                        Browse Shared Archive
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- 3. COMMUNITY FEED VIEW --- */}
        {activeTab === 'community' && (
          <div className={`${styles.communityContainer} pannon-card animate-pannon-reveal`}>
            <div className={styles.communityHeader}>
              <h2>SERVER ACTIVITY LEDGER FEED</h2>
              <p>Activity reviews, ratings, and logs posted by registered members on this server.</p>
            </div>

            {/* GitHub-style Contribution Calendar representing global ledger */}
            <ActivityCalendar />

            <div className={styles.activityFeedList}>
              {diary.map((log) => {
                const media = getMediaDetails(log.mediaId)
                if (!media) return null
                return (
                  <div key={log.id} className={`${styles.activityFeedItem} pannon-card`}>
                    <img src={media.coverUrl} alt={media.title} className={styles.feedCover} />
                    
                    <div className={styles.feedDetails}>
                      <div className={styles.feedItemHeader}>
                        <div className={styles.feedUserTitle}>
                          <strong>@{log.userId}</strong>
                          <span>logged activity for</span>
                          <strong className={styles.feedMediaLink} onClick={() => {
                            setActiveTab('library')
                            setSelectedLibraryMediaId(media.id)
                          }}>
                            {media.title}
                          </strong>
                        </div>
                        <span className={styles.feedDate}>{log.loggedAt}</span>
                      </div>

                      <div className={styles.feedRatingRow}>
                        <div className={styles.recommendBadge}>
                          {log.recommended ? (
                            <span className={styles.badgeYes}><ThumbsUp size={12} fill="currentColor" /> RECOMMENDS</span>
                          ) : (
                            <span className={styles.badgeNo}><ThumbsDown size={12} fill="currentColor" /> CRITICIZES</span>
                          )}
                        </div>

                        <div className={styles.feedStars}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              size={12} 
                              fill={star <= log.rating ? 'var(--pannon-gold)' : 'transparent'} 
                              stroke={star <= log.rating ? 'var(--pannon-gold)' : 'var(--text-muted)'} 
                            />
                          ))}
                        </div>
                      </div>

                      {log.review && (
                        <div className={styles.feedReviewText}>
                          "{log.review}"
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}

              {diary.length === 0 && (
                <div className={styles.emptyFeedMsg}>
                  No user logs have been written yet on this homelab server.
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* --- PLAYBACK PLAYER OVERLAY --- */}
      <MediaPlayer 
        item={activePlaybackItem} 
        onClose={() => setActivePlaybackItem(null)} 
        onChangeItem={setActivePlaybackItem}
      />

      {/* --- WRITE REVIEW MODAL --- */}
      <LogMediaModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        catalog={catalog}
        preselectedItem={preselectedLogItem}
        onSave={addLog}
      />

      {/* --- UPLOAD/EDIT MEDIA MODAL --- */}
      <UploadMediaModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false)
          setEditingMediaItem(null)
        }}
        onUpload={uploadMedia}
        onUpdate={updateMedia}
        editItem={editingMediaItem}
      />
    </div>
  )
}