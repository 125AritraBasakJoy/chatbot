import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTop } from 'primereact/scrolltop'
import { AuthProvider, useAuth } from './hooks/useAuth'
import TopBar from './components/layout/TopBar'
import Header from './components/layout/Header'
import SessionBar from './components/layout/SessionBar'
import AuthBar from './components/layout/AuthBar'
import Footer from './components/layout/Footer'
import { TblChatWidget as Chatbot } from './chat/TblChatWidget'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import UserDashboard from './pages/UserDashboard'
import SecureAction from './pages/SecureAction'
import Cockpit from './pages/Cockpit'
import Onboarding from './pages/Onboarding'
import ApplicationStatus from './pages/ApplicationStatus'

// On the admin/customer end we hide the public site chrome and show a session
// bar (logo + welcome + logout) instead.
const SESSION_AREA = ['/admin', '/user', '/onboarding', '/secure']

const isSessionArea = (pathname: string): boolean =>
  SESSION_AREA.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))

const LoginGate = () => {
  const { user, isAuthenticated } = useAuth()
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/user'} replace />
  }
  return <Login />
}

const SessionFooter = () => (
  <footer className="tbl-session-footer">
    <div className="container-fluid tbl-session-footer__inner">
      <span>
        © {new Date().getFullYear()} Trust Bank PLC — Demo environment. All data stays in-country.
      </span>
      <span>
        <i className="pi pi-shield" aria-hidden="true" /> Bangladesh Bank compliant
      </span>
    </div>
  </footer>
)

const Shell = () => {
  const location = useLocation()
  const sessionArea = isSessionArea(location.pathname)
  const isLogin = location.pathname === '/login'

  return (
    <div className="page-container">
      {sessionArea ? <SessionBar /> : isLogin ? <AuthBar /> : (
        <>
          <TopBar />
          <Header />
        </>
      )}

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginGate />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cockpit"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Cockpit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/secure/action/:id" element={<SecureAction />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/onboarding/track" element={<ApplicationStatus />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {sessionArea ? <SessionFooter /> : <Footer />}
      <Chatbot />
      <ScrollTop threshold={400} className="tbl-scrolltop" />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App