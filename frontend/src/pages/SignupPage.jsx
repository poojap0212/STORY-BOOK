import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { register } from '../api/client'

const AGE_GROUPS = [
  { value: 'child', icon: '🧒', label: 'Child', sub: '4–10 yrs' },
  { value: 'teen', icon: '🧑', label: 'Teen', sub: '11–17 yrs' },
  { value: 'adult', icon: '🧓', label: 'Adult', sub: '18+ yrs' },
]

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', age_group: 'adult' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) {
      return toast.error('Please fill in all fields')
    }
    setLoading(true)
    try {
      await register(form)
      toast.success('Account created! Check your email for the OTP 📧')
      navigate('/verify-email', { state: { email: form.email } })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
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

        <h2 className="auth-title">Create your account</h2>
        <p className="auth-subtitle">Join thousands of storytellers today</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Your Name</label>
            <div className="input-with-icon">
              <User className="input-icon" />
              <input
                id="name"
                name="name"
                type="text"
                className="form-input"
                placeholder="e.g. Arjun Sharma"
                value={form.name}
                onChange={handleChange}
              />
            </div>
          </div>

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
                placeholder="Min 6 characters"
                value={form.password}
                onChange={handleChange}
              />
              {showPass
                ? <EyeOff className="input-eye" onClick={() => setShowPass(false)} />
                : <Eye className="input-eye" onClick={() => setShowPass(true)} />
              }
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">I am a…</label>
            <div className="age-selector">
              {AGE_GROUPS.map((a) => (
                <div
                  key={a.value}
                  className={`age-option ${form.age_group === a.value ? 'selected' : ''}`}
                  onClick={() => setForm({ ...form, age_group: a.value })}
                >
                  <span className="age-icon">{a.icon}</span>
                  <div className="age-label">{a.label}</div>
                  <div style={{ fontSize: '11px', color: 'var(--clr-text-dim)', marginTop: '2px' }}>{a.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" id="register-btn" className="btn btn-primary" disabled={loading}>
            {loading ? <><span className="spinner" /> Creating account…</> : '✨ Create Account'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/signin">Sign In</Link>
        </p>
      </div>
    </div>
  )
}
