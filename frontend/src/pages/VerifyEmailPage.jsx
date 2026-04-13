import React, { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { verifyEmail, resendOtp } from '../api/client'

export default function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email || ''
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resendCd, setResendCd] = useState(0)
  const inputRefs = useRef([])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (resendCd > 0) {
      const t = setTimeout(() => setResendCd(resendCd - 1), 1000)
      return () => clearTimeout(t)
    }
  }, [resendCd])

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (value && index < 5) inputRefs.current[index + 1]?.focus()
    if (newOtp.every(d => d !== '')) handleVerify(newOtp.join(''))
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      const newOtp = pasted.split('')
      setOtp(newOtp)
      inputRefs.current[5]?.focus()
      handleVerify(pasted)
    }
  }

  const handleVerify = async (code) => {
    setLoading(true)
    try {
      await verifyEmail({ email, otp_code: code })
      toast.success('Email verified! Welcome to StoryBook 🎉')
      navigate('/signin')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid OTP')
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      await resendOtp({ email })
      toast.success('OTP resent! Check your inbox 📧')
      setResendCd(60)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to resend')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">✉️</span>
          <h1>StoryBook</h1>
          <p>Where every story begins…</p>
        </div>

        <h2 className="auth-title">Verify your email</h2>
        <p className="auth-subtitle">
          We sent a 6-digit OTP to{' '}
          <strong style={{ color: 'var(--clr-primary-light)' }}>{email}</strong>
        </p>

        <div className="otp-container" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputRefs.current[i] = el)}
              id={`otp-${i}`}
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

        <button
          id="verify-btn"
          className="btn btn-primary"
          onClick={() => handleVerify(otp.join(''))}
          disabled={loading || otp.some(d => !d)}
        >
          {loading ? <><span className="spinner" /> Verifying…</> : '✅ Verify Email'}
        </button>

        <p className="auth-link" style={{ marginTop: '16px' }}>
          Didn't receive it?{' '}
          {resendCd > 0
            ? <span style={{ cursor: 'default', color: 'var(--clr-text-dim)' }}>Resend in {resendCd}s</span>
            : <span onClick={handleResend}>Resend OTP</span>
          }
        </p>
      </div>
    </div>
  )
}
