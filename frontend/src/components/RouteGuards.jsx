import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function PrivateRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '60px', marginBottom: '16px', animation: 'floatLogo 3s ease-in-out infinite' }}>📖</div>
          <p style={{ color: 'var(--clr-text-muted)', fontWeight: 600 }}>Loading StoryBook…</p>
        </div>
      </div>
    )
  }

  return user ? children : <Navigate to="/signin" replace />
}

export function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : children
}
