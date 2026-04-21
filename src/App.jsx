// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useState, useEffect } from 'react'

import LandingPage from './pages/LandingPage'
import RequestFormPage from './pages/RequestFormPage'
import TrackRequestPage from './pages/TrackRequestPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import UserRegisterPage from './pages/UserRegisterPage'
import UserLoginPage from './pages/UserLoginPage'
import UserDashboardPage from './pages/UserDashboardPage'
import UserProfilePage from './pages/UserProfilePage'
import BibleLessonViewPage from './pages/BibleLessonViewPage'
import ConfessionsPage from './pages/ConfessionsPage'
import ConfessionFormPage from './pages/ConfessionFormPage'
import AdminConfessionsPage from './pages/AdminConfessionsPage'
import Spinner from './components/Spinner'

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth()
  const [timeout, setTimeout] = useState(false)
  
  useEffect(() => {
    const timer = setTimeout(() => setTimeout(true), 3000)
    return () => clearTimeout(timer)
  }, [])
  
  if (!user && !timeout) {
    return <Spinner />
  }
  
  if (!user) {
    return <Navigate to="/admin/login" replace />
  }
  
  return children
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/request" element={<RequestFormPage />} />
            <Route path="/track/:trackingId" element={<TrackRequestPage />} />
            <Route path="/confessions" element={<ConfessionsPage />} />
            <Route path="/confession-form" element={<ConfessionFormPage />} />
            
            {/* Admin Auth Routes */}
            <Route path="/admin/login" element={<LoginPage />} />
            
            {/* Protected Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            
            <Route path="/admin/confessions" element={
              <ProtectedRoute>
                <AdminConfessionsPage />
              </ProtectedRoute>
            } />
            
            {/* User Routes */}
            <Route path="/user/register" element={<UserRegisterPage />} />
            <Route path="/user/login" element={<UserLoginPage />} />
            <Route path="/user/dashboard" element={<UserDashboardPage />} />
            <Route path="/user/profile" element={<UserProfilePage />} />
            <Route path="/bible/:lessonId" element={<BibleLessonViewPage />} />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text)',
                border: '1px solid var(--border)'
              }
            }}
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
