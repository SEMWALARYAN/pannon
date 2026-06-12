"use client"
import React, { useState, useEffect } from 'react'
import { X, Upload, Check, Edit3 } from 'lucide-react'
import { MediaItem } from '@/context/AuthContext'
import styles from './UploadMediaModal.module.css'

interface UploadMediaModalProps {
  isOpen: boolean
  onClose: () => void
  onUpload: (media: Omit<MediaItem, 'id' | 'uploadedBy'>) => void
  onUpdate?: (id: string, media: Omit<MediaItem, 'id' | 'uploadedBy'>) => void
  editItem?: MediaItem | null
}

export default function UploadMediaModal({ isOpen, onClose, onUpload, onUpdate, editItem }: UploadMediaModalProps) {
  const [type, setType] = useState<'movie' | 'book' | 'music' | 'game'>('movie')
  const [title, setTitle] = useState('')
  const [creator, setCreator] = useState('')
  const [year, setYear] = useState(new Date().getFullYear())
  const [genre, setGenre] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [streamUrl, setStreamUrl] = useState('')
  const [duration, setDuration] = useState('')
  const [pages, setPages] = useState<number>(100)
  const [description, setDescription] = useState('')
  const [tagsInput, setTagsInput] = useState('')

  // Populating standard fields for update (Edit) or resetting for upload (Create)
  useEffect(() => {
    if (isOpen) {
      if (editItem) {
        setType(editItem.type)
        setTitle(editItem.title)
        setCreator(editItem.creator)
        setYear(editItem.year)
        setGenre(editItem.genre)
        setCoverUrl(editItem.coverUrl)
        setStreamUrl(editItem.streamUrl || '')
        setDuration(editItem.duration || '')
        setPages(editItem.pages || 100)
        setDescription(editItem.description)
        setTagsInput(editItem.tags ? editItem.tags.join(', ') : '')
      } else {
        setType('movie')
        setTitle('')
        setCreator('')
        setYear(new Date().getFullYear())
        setGenre('')
        setCoverUrl('')
        setStreamUrl('')
        setDuration('')
        setPages(100)
        setDescription('')
        setTagsInput('')
      }
    }
  }, [editItem, isOpen])

  if (!isOpen) return null

  const handleGenerateCover = () => {
    const randomId = Math.floor(Math.random() * 1000)
    setCoverUrl(`https://images.unsplash.com/photo-${randomId % 2 === 0 ? '1550745165' : '1612287230202'}-9bc0b252726f?w=600&auto=format&fit=crop&q=80`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !creator.trim()) return

    const finalCover = coverUrl.trim() || 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=600&auto=format&fit=crop&q=80'
    const finalStream = streamUrl.trim() || (type === 'movie' ? 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' : type === 'music' ? 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' : type === 'game' ? 'snake-arcade' : 'mock-book-reader')

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0)

    const mediaData = {
      title,
      creator,
      year: Number(year),
      genre,
      type,
      coverUrl: finalCover,
      streamUrl: finalStream,
      duration: (type !== 'book' && type !== 'game') ? duration : undefined,
      pages: type === 'book' ? Number(pages) : undefined,
      description,
      tags
    }

    if (editItem && onUpdate) {
      onUpdate(editItem.id, mediaData)
    } else {
      onUpload(mediaData)
    }

    // Reset Form
    setTitle('')
    setCreator('')
    setYear(new Date().getFullYear())
    setGenre('')
    setCoverUrl('')
    setStreamUrl('')
    setDuration('')
    setPages(100)
    setDescription('')
    setTagsInput('')
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={`${styles.modal} pannon-card animate-pannon-reveal`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{editItem ? 'EDIT ARCHIVE DETAILS' : 'UPLOAD ARCHIVE TO PANNON SYSTEM'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.row}>
            {/* Left form block */}
            <div className={styles.column}>
              <div className={styles.inputGroup}>
                <label>Media Classification</label>
                <div className={styles.typeSelector}>
                  {(['movie', 'book', 'music', 'game'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`${styles.typeBtn} ${type === t ? styles.activeType : ''}`}
                      onClick={() => setType(t)}
                    >
                      {t === 'movie' ? 'Movie' : t === 'book' ? 'Book' : t === 'music' ? 'Audio' : 'Game'}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="title">Title Name</label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="pannon-input"
                  placeholder="e.g. Hades II"
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="creator">
                  {type === 'movie' ? 'Director' : type === 'book' ? 'Author' : type === 'music' ? 'Artist' : 'Studio / Developer'}
                </label>
                <input
                  type="text"
                  id="creator"
                  value={creator}
                  onChange={(e) => setCreator(e.target.value)}
                  className="pannon-input"
                  placeholder="e.g. Supergiant Games"
                  required
                />
              </div>

              <div className={styles.rowGrid}>
                <div className={styles.inputGroup} style={{ flex: 1 }}>
                  <label htmlFor="year">Release Year</label>
                  <input
                    type="number"
                    id="year"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="pannon-input"
                    min={1800}
                    max={2100}
                    required
                  />
                </div>

                <div className={styles.inputGroup} style={{ flex: 1.5 }}>
                  <label htmlFor="genre">Genre Class</label>
                  <input
                    type="text"
                    id="genre"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="pannon-input"
                    placeholder="e.g. Rogue-like / Action"
                    required
                  />
                </div>
              </div>

              {type === 'book' ? (
                <div className={styles.inputGroup}>
                  <label htmlFor="pages">Page Count</label>
                  <input
                    type="number"
                    id="pages"
                    value={pages}
                    onChange={(e) => setPages(Number(e.target.value))}
                    className="pannon-input"
                    min={1}
                    required
                  />
                </div>
              ) : type !== 'game' ? (
                <div className={styles.inputGroup}>
                  <label htmlFor="duration">Length (Duration)</label>
                  <input
                    type="text"
                    id="duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="pannon-input"
                    placeholder="e.g. 2h 35m or 4m 12s"
                    required
                  />
                </div>
              ) : null}
            </div>

            {/* Right form block */}
            <div className={styles.column}>
              <div className={styles.inputGroup}>
                <label htmlFor="coverUrl">Cover Image URL</label>
                <div className={styles.urlInputBlock}>
                  <input
                    type="url"
                    id="coverUrl"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="pannon-input"
                    style={{ flex: 1 }}
                    placeholder="https://images.unsplash.com/..."
                  />
                  <button
                    type="button"
                    onClick={handleGenerateCover}
                    className="btn-pannon-gold"
                    style={{ padding: '6px 12px', fontSize: '11px' }}
                  >
                    Auto Art
                  </button>
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="streamUrl">Stream/File URL (Optional)</label>
                <input
                  type="text"
                  id="streamUrl"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  className="pannon-input"
                  placeholder="Paste direct file paths / stream links"
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="tagsInput">Media Search Tags (Comma separated)</label>
                <input
                  type="text"
                  id="tagsInput"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="pannon-input"
                  placeholder="e.g. action, classic, rogue-like"
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="description">Media Synopsis / Description</label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="pannon-input"
                  rows={4}
                  placeholder="Provide an accession description for Pannon search records..."
                  required
                ></textarea>
              </div>
            </div>
          </div>

          <div className={styles.footer}>
            <button type="button" className="btn-pannon-muted" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pannon-play">
              {editItem ? <Edit3 size={16} /> : <Upload size={16} />}
              <span>{editItem ? 'Save Changes' : 'Publish to Catalog'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
