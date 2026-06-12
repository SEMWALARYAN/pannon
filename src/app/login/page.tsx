"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import styles from './login.module.css'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !email.trim()) {
      setError('Please fill in all fields')
      return
    }
    
    const success = login(username, email)
    if (success) {
      router.push('/')
    } else {
      setError('Failed to log in. Please try again.')
    }
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.card} animate-typewriter`}>
        <div className={styles.header}>
          <div className={styles.logoCircle}>
            <span className={styles.logoIcon}>P</span>
          </div>
          <h1>Welcome to Pannon</h1>
          <p>Your self-hosted media tracker & library</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorBanner}>{error}</div>}
          
          <div className={styles.inputGroup}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="pannon-input"
              placeholder="e.g. alex"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pannon-input"
              placeholder="e.g. alex@homelab.local"
              required
            />
          </div>

          <button type="submit" className="btn-pannon-gold" style={{ width: '100%', marginTop: '10px' }}>
            Enter Library
          </button>
        </form>

        <div className={styles.footer}>
          <p>
            Don't have an account? <Link href="/signup">Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
