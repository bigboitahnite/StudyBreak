import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn, signUp } from '../lib/supabase'
import './AuthPage.css'

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', username: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  function update(key, val) {
    setForm(f => ({ ...f, [key]: val }))
    setError('')
  }

  async function handleSubmit() {
    setLoading(true); setError(''); setSuccess('')
    try {
      if (isSignUp) {
        if (!form.username.trim()) { setError('Username is required.'); setLoading(false); return }
        await signUp(form.email, form.password, form.username)
        setSuccess('Account created! Check your email to confirm, then sign in.')
        setIsSignUp(false)
      } else {
        await signIn(form.email, form.password)
        navigate('/')
      }
    } catch (e) {
      setError(e.message || 'Something went wrong.')
    }
    setLoading(false)
  }

  function handleKey(e) {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div className="page auth-page">
      <div className="auth-card fade-up">
        <div className="auth-logo">🎮</div>
        <h1 className="auth-title">{isSignUp ? 'Create Account' : 'Welcome Back'}</h1>
        <p className="auth-sub">{isSignUp ? 'Join StudyBreak and track your progress' : 'Sign in to your StudyBreak account'}</p>

        <div className="auth-form">
          {isSignUp && (
            <div className="form-group">
              <label>Username</label>
              <input
                className="input"
                placeholder="coolplayer99"
                value={form.username}
                onChange={e => update('username', e.target.value)}
                onKeyDown={handleKey}
              />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input
              className="input"
              type="email"
              placeholder="you@school.edu"
              value={form.email}
              onChange={e => update('email', e.target.value)}
              onKeyDown={handleKey}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => update('password', e.target.value)}
              onKeyDown={handleKey}
            />
          </div>

          {error && <div className="auth-error">⚠️ {error}</div>}
          {success && <div className="auth-success">✅ {success}</div>}

          <button
            className="btn btn-primary auth-submit"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </div>

        <button className="auth-toggle" onClick={() => { setIsSignUp(!isSignUp); setError(''); setSuccess('') }}>
          {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  )
}
