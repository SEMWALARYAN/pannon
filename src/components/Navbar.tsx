"use client"
import React from 'react'
import { useAuth } from '@/context/AuthContext'
import { Film, BookOpen, Music, LogOut, Library, Compass, Users, Gamepad2 } from 'lucide-react'
import styles from './Navbar.module.css'

interface NavbarProps {
  activeTab: 'library' | 'catalog' | 'community'
  setActiveTab: (tab: 'library' | 'catalog' | 'community') => void
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const { user, logout } = useAuth()

  return (
    <nav className={`${styles.nav} pannon-card`}>
      <div className={styles.logoGroup}>
        <div className={styles.logoCircle}>P</div>
        <span className={styles.logoText}>Pannon</span>
      </div>

      <div className={styles.navLinks}>
        <button 
          onClick={() => setActiveTab('catalog')} 
          className={`${styles.navBtn} ${activeTab === 'catalog' ? styles.active : ''}`}
        >
          <Compass size={16} />
          <span>Shared Catalog</span>
        </button>

        <button 
          onClick={() => setActiveTab('library')} 
          className={`${styles.navBtn} ${activeTab === 'library' ? styles.active : ''}`}
        >
          <Library size={16} />
          <span>My Library</span>
        </button>

        <button 
          onClick={() => setActiveTab('community')} 
          className={`${styles.navBtn} ${activeTab === 'community' ? styles.active : ''}`}
        >
          <Users size={16} />
          <span>Activity Feed</span>
        </button>
      </div>

      <div className={styles.actions}>
        {user && (
          <div className={styles.profileGroup}>
            <div className={styles.userInfo}>
              <span className={styles.username}>{user.username}</span>
              <span className={styles.userRole}>online</span>
            </div>
            <button onClick={logout} className={styles.logoutBtn} title="Log Out">
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
