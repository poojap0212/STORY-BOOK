import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { PrivateRoute, PublicRoute } from './components/RouteGuards'
import SignupPage from './pages/SignupPage'
import SigninPage from './pages/SigninPage'
import VerifyEmailPage from './pages/VerifyEmailPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import SplashCursor from './components/SplashCursor'
import DashboardPage from './pages/DashboardPage'

// Animated background orbs
function BgOrbs() {
  return (
    <div className="bg-orbs">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <BgOrbs />
        <SplashCursor
          SIM_RESOLUTION={128}
          DYE_RESOLUTION={1440}
          DENSITY_DISSIPATION={3.5}
          VELOCITY_DISSIPATION={2}
          PRESSURE={0.1}
          CURL={3}
          SPLAT_RADIUS={0.2}
          SPLAT_FORCE={6000}
          COLOR_UPDATE_SPEED={10}
        />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#17113a',
              color: '#f0ecff',
              border: '1px solid rgba(139,92,246,0.3)',
              borderRadius: '12px',
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 600,
            },
            success: { iconTheme: { primary: '#a78bfa', secondary: '#17113a' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#17113a' } },
          }}
        />
        <Routes>
          <Route path="/" element={<Navigate to="/signin" replace />} />
          <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
          <Route path="/signin" element={<PublicRoute><SigninPage /></PublicRoute>} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/signin" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
