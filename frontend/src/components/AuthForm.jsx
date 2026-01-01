import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import './AuthForm.css'

const AuthForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isLogin = location.pathname === '/login'
  const [isLoginMode, setIsLoginMode] = useState(isLogin)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [signupSuccess, setSignupSuccess] = useState(false)

  const API_BASE = 'http://localhost:8000'

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    if (searchParams.get('signup') === 'success') {
      setSignupSuccess(true)
      setMessage('Account created successfully! Please log in.')
    }
    setIsLoginMode(isLogin)
    setMessage('')
  }, [isLogin, location.search])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    
    const emailVal = email.trim()
    const passwordVal = password.trim()
    const nameVal = name.trim()

    if (!emailVal || !passwordVal || (!isLoginMode && !nameVal)) {
      setMessage('Please fill in all required fields.')
      return
    }

    try {
      const endpoint = isLoginMode ? '/api/accounts/login/' : '/api/accounts/signup/'
      const payload = {
        email: emailVal,
        password: passwordVal,
        ...(!isLoginMode && { name: nameVal })
      }

      setMessage(isLoginMode ? 'Logging in...' : 'Creating account...')
      setLoading(true)

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      })

      const data = await response.json().catch(() => ({}))
      
      if (!response.ok) {
        const errorMsg = data.detail || data.error || 'Authentication failed'
        throw new Error(errorMsg)
      }

      if (isLoginMode) {
        // Handle successful login
        localStorage.setItem('user', JSON.stringify(data.user || data))
        localStorage.setItem('token', data.token || '')
        localStorage.setItem('userDisplayName', data.user?.first_name || data.first_name || emailVal.split('@')[0] || 'User')
        setMessage('Login successful! Redirecting...')
        setTimeout(() => {
          window.location.href = '/home'
        }, 1000)
      } else {
        // Handle successful signup
        setSignupSuccess(true)
        setMessage('Account created successfully!')
        // Clear the form
        setEmail('')
        setPassword('')
        setName('')
        // Redirect to login after successful signup
        setTimeout(() => {
          window.location.href = '/login?signup=success'
        }, 1500)
      }
    } catch (error) {
      console.error('Authentication error:', error)
      setMessage(error.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    const newMode = !isLoginMode
    setIsLoginMode(newMode)
    setSignupSuccess(false)
    setMessage('')
    // Clear form fields when toggling
    if (newMode) {
      navigate('/login')
    } else {
      navigate('/signup')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-form">
        {!signupSuccess ? (
          <>
            <h1>{isLoginMode ? 'Log in to Spotify' : 'Sign up for Spotify'}</h1>
            <form onSubmit={handleSubmit} noValidate>
              {!isLoginMode && (
                <div className="form-group">
                  <label htmlFor="name">Display name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="What should we call you?"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    required={!isLoginMode}
                    disabled={loading}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isLoginMode ? "current-password" : "new-password"}
                  required
                  disabled={loading}
                />
              </div>

              {message && (
                <div className={`message ${signupSuccess ? 'success' : 'error'}`}>
                  {message}
                </div>
              )}

              <button 
                type="submit" 
                className="auth-button" 
                disabled={loading}
              >
                {loading ? 'Processing...' : (isLoginMode ? 'Log In' : 'Sign Up')}
              </button>
            </form>
          </>
        ) : (
          <div className="success-state">
            <h1>Account Created Successfully!</h1>
            <p>Your account has been created. You can now log in with your credentials.</p>
            <button 
              onClick={() => {
                setSignupSuccess(false)
                setIsLoginMode(true)
                navigate('/login')
              }} 
              className="auth-button"
            >
              Go to Login
            </button>
          </div>
        )}

        {!signupSuccess && (
          <div className="toggle-auth">
            {isLoginMode ? "Don't have an account?" : 'Already have an account?'}
            <button 
              type="button"
              className="link-button"
              onClick={toggleMode}
              disabled={loading}
            >
              {isLoginMode ? 'Sign up' : 'Log in'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AuthForm