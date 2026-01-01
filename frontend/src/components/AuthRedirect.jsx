import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const AuthRedirect = () => {
  const location = useLocation()
  const isLogin = location.pathname === '/login'
  const isSignup = location.pathname === '/signup' || location.pathname === '/register'

  useEffect(() => {
    // Redirect to the standalone HTML page
    const mode = isLogin ? 'login' : 'register'
    window.location.href = `/auth-page/index.html?mode=${mode}`
  }, [isLogin, isSignup])

  return (
    <div className='h-screen bg-black flex items-center justify-center text-white'>
      <p>Redirecting to {isLogin ? 'login' : 'register'} page...</p>
    </div>
  )
}

export default AuthRedirect

