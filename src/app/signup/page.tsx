"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import styles from '../login/login.module.css'

export default function SignupPage() {
  const router = useRouter()
  const { signup } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !email.trim()) {
      setError('Please fill in all fields')
      return
    }
    
    if (email.trim() !== confirmEmail.trim()) {
      setError('Emails do not match')
      return
    }
    
    const success = signup(username, email)
    if (success) {
      router.push('/')
    } else {
      setError('Failed to create account. Please try again.')
    }
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.card} animate-typewriter`}>
        <div className={styles.header}>
          <div className={styles.logoCircle}>
            <span className={styles.logoIcon}>P</span>
          </div>
          <h1>Create Account</h1>
          <p>Join Pannon Homelab Library Hub</p>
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

          <div className={styles.inputGroup}>
            <label htmlFor="confirmEmail">Confirm Email</label>
            <input
              type="email"
              id="confirmEmail"
              value={confirmEmail}
              onChange={(e) => setConfirmEmail(e.target.value)}
              className="pannon-input"
              placeholder="Re-enter your email"
              required
            />
          </div>

          <button type="submit" className="btn-pannon-gold" style={{ width: '100%', marginTop: '10px' }}>
            Register & Enter
          </button>
        </form>

        <div className={styles.footer}>
          <p>
            Already have an account? <Link href="/login">Log in here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
