import { FormEvent, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './Login.scss'

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Please fill in both username and password.')
      return
    }
    setSubmitting(true)
    const result = await login(username, password)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error ?? 'Unable to log in.')
      return
    }
    navigate(result.user?.role === 'admin' ? '/admin' : '/user')
  }

  return (
    <div className="login-page">
      <div className="container">
        <h1 className="login-page__title">Log in</h1>

        <div className="login-page__tabs">
          <span className="login-page__tab is-active">Log in</span>
          <Link to="#" className="login-page__tab">Reset your password</Link>
        </div>

        <div className="login-page__panel">
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-form__field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your Trust Bank PLC. username."
                autoComplete="username"
              />
            </div>

            <div className="login-form__field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter the password that accompanies your username."
                autoComplete="current-password"
              />
            </div>

            {error && <div className="login-form__error" role="alert">{error}</div>}

            <button type="submit" className="button login-form__submit" disabled={submitting}>
              {submitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login