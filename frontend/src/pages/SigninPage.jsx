import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { login, getMe } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function SigninPage() {
  const navigate = useNavigate()
  const { loginUser } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Please fill all fields')
    setLoading(true)
    try {
      const tokenRes = await login(form)
      const token = tokenRes.data.access_token
      localStorage.setItem('sb_token', token)
      const meRes = await getMe()
      loginUser(token, meRes.data)
      toast.success(`Welcome back, ${meRes.data.name}! 🎉`)
      navigate('/dashboard')
    } catch (err) {
      const detail = err.response?.data?.detail || 'Login failed'
      if (detail.includes('not verified')) {
        toast.error('Email not verified. Please check your inbox.')
        navigate('/verify-email', { state: { email: form.email } })
      } else {
        toast.error(detail)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">📖</span>
          <h1>StoryBook</h1>
          <p>Where every story begins…</p>
        </div>

        <h2 className="auth-title">Welcome back!</h2>
        <p className="auth-subtitle">Sign in to continue your storytelling journey</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <Mail className="input-icon" />
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon" />
              <input
                id="password"
                name="password"
                type={showPass ? 'text' : 'password'}
                className="form-input"
                placeholder="Your password"
                value={form.password}
                onChange={handleChange}
              />
              {showPass
                ? <EyeOff className="input-eye" onClick={() => setShowPass(false)} />
                : <Eye className="input-eye" onClick={() => setShowPass(true)} />
              }
            </div>
          </div>

          <div style={{ textAlign: 'right', marginBottom: '20px', marginTop: '-8px' }}>
            <Link to="/forgot-password" style={{ fontSize: '13px', color: 'var(--clr-primary-light)', textDecoration: 'none', fontWeight: 700 }}>
              Forgot password?
            </Link>
          </div>

          <button id="login-btn" type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <><span className="spinner" /> Signing in…</> : '🚀 Sign In'}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  )
}
