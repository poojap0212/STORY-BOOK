import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { forgotPassword, resetPassword } from '../api/client'

const STEPS = {
  EMAIL: 'email',
  OTP: 'otp',
  RESET: 'reset',
  DONE: 'done',
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(STEPS.EMAIL)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resendCd, setResendCd] = useState(0)
  const inputRefs = useRef([])

  useEffect(() => {
    if (resendCd > 0) {
      const t = setTimeout(() => setResendCd(resendCd - 1), 1000)
      return () => clearTimeout(t)
    }
  }, [resendCd])

  useEffect(() => {
    if (step === STEPS.OTP) setTimeout(() => inputRefs.current[0]?.focus(), 100)
  }, [step])

  const handleSendOtp = async (e) => {
    e.preventDefault()
    if (!email) return toast.error('Enter your email')
    setLoading(true)
    try {
      await forgotPassword({ email })
      toast.success('OTP sent! Check your inbox 📧')
      setStep(STEPS.OTP)
      setResendCd(60)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (value && index < 5) inputRefs.current[index + 1]?.focus()
    if (newOtp.every(d => d !== '')) setStep(STEPS.RESET)
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      setStep(STEPS.RESET)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!password || password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await resetPassword({ email, otp_code: otp.join(''), new_password: password })
      toast.success('Password reset! You can now sign in 🎉')
      setStep(STEPS.DONE)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Reset failed')
      if (err.response?.data?.detail?.includes('Invalid') || err.response?.data?.detail?.includes('expired')) {
        setOtp(['', '', '', '', '', ''])
        setStep(STEPS.OTP)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      await forgotPassword({ email })
      toast.success('OTP resent!')
      setResendCd(60)
      setOtp(['', '', '', '', '', ''])
      setTimeout(() => inputRefs.current[0]?.focus(), 100)
    } catch {}
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">{step === STEPS.DONE ? '🎉' : '🔐'}</span>
          <h1>StoryBook</h1>
          <p>Where every story begins…</p>
        </div>

        {step === STEPS.EMAIL && (
          <>
            <h2 className="auth-title">Forgot password?</h2>
            <p className="auth-subtitle">Enter your email and we'll send you an OTP to reset it</p>
            <form onSubmit={handleSendOtp}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-with-icon">
                  <Mail className="input-icon" />
                  <input
                    id="forgot-email"
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button id="send-otp-btn" type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" /> Sending OTP…</> : '📧 Send OTP'}
              </button>
            </form>
          </>
        )}

        {step === STEPS.OTP && (
          <>
            <h2 className="auth-title">Enter OTP</h2>
            <p className="auth-subtitle">
              Check your inbox at <strong style={{ color: 'var(--clr-primary-light)' }}>{email}</strong>
            </p>
            <div className="otp-container" onPaste={handlePaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  id={`fp-otp-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  className="otp-input"
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                />
              ))}
            </div>
            <p className="auth-link">
              {resendCd > 0
                ? <span style={{ color: 'var(--clr-text-dim)', cursor: 'default' }}>Resend in {resendCd}s</span>
                : <span onClick={handleResend}>Resend OTP</span>
              }
            </p>
          </>
        )}

        {step === STEPS.RESET && (
          <>
            <h2 className="auth-title">Set new password</h2>
            <p className="auth-subtitle">Choose a strong password for your account</p>
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" />
                  <input
                    id="new-password"
                    type={showPass ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {showPass
                    ? <EyeOff className="input-eye" onClick={() => setShowPass(false)} />
                    : <Eye className="input-eye" onClick={() => setShowPass(true)} />
                  }
                </div>
              </div>
              <button id="reset-btn" type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" /> Resetting…</> : '🔑 Reset Password'}
              </button>
            </form>
          </>
        )}

        {step === STEPS.DONE && (
          <>
            <h2 className="auth-title">Password reset! 🎉</h2>
            <p className="auth-subtitle">Your password has been updated. You can now sign in.</p>
            <Link to="/signin" id="goto-signin" className="btn btn-primary" style={{ marginTop: '12px', display: 'flex' }}>
              🚀 Go to Sign In
            </Link>
          </>
        )}

        <p className="auth-link">
          <Link to="/signin">← Back to Sign In</Link>
        </p>
      </div>
    </div>
  )
}
