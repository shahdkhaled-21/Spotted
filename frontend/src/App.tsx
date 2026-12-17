import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppHeader from './components/AppHeader'
import AuthProvider from './auth/AuthProvider'
import { ThemeLanguageProvider } from './context/ThemeLanguageContext'
import FloatingAmbientDock from './components/FloatingAmbientDock'
import StudyLogger from './components/StudyLogger'
import LoadingSkeleton from './components/LoadingSkeleton'
import ErrorBoundary from './components/ErrorBoundary'
import RequireAuth from './auth/RequireAuth'
import Footer from './components/Footer'

const ExplorePage = lazy(() => import('./pages/ExplorePage'))
const PlaceProfilePage = lazy(() => import('./pages/PlaceProfilePage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SavedPage = lazy(() => import('./pages/SavedPage'))
const DesignPlayground = lazy(() => import('./pages/DesignPlayground'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

export default function App() {
  return (
    <ThemeLanguageProvider>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
          <AppHeader />
          <main className="p-4">
            <ErrorBoundary>
              <Suspense fallback={<LoadingSkeleton />}>
                <Routes>
                  <Route path="/" element={<ExplorePage />} />
                  <Route path="/place/:id" element={<PlaceProfilePage />} />
                  <Route path="/compare" element={<ComparePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<LoginPage />} />
                  <Route path="/register" element={<LoginPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route
                    path="/saved"
                    element={
                      <RequireAuth>
                        <SavedPage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <RequireAuth>
                        <ProfilePage />
                      </RequireAuth>
                    }
                  />
                  <Route path="/design-preview" element={<DesignPlayground />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Footer />
          {/* Option C: Floating Ambient Language & Theme Dock */}
          <FloatingAmbientDock />
          <StudyLogger />
        </div>
      </AuthProvider>
    </ThemeLanguageProvider>
  )
}
