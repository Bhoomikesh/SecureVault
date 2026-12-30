
import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'

import App from './App.jsx'
import ProtectedRoute from './component/ProtectedRoute.jsx'

const Signup = lazy(() => import('./pages/Signup.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'))
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'))
const Dashboard = lazy(() => import('./dashboard/Dashboard.jsx'))

function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#080910',
            color: '#c4b5fd',
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '14px',
          }}
        >
          Loading SecureVault...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<App />} />

        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
