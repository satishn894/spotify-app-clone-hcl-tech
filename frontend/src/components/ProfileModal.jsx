import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API_BASE = 'http://localhost:8000'

const ProfileModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate()
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isOpen) {
      fetchUserData()
    }
  }, [isOpen])

  const fetchUserData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`${API_BASE}/api/accounts/me/`, {
        method: 'GET',
        credentials: 'include',
      })

      if (response.status === 401) {
        setError('Session expired. Please log in again.')
        return
      }

      const data = await response.json()
      
      if (data.authenticated && data.id) {
        setUserData(data)
      } else {
        // Fallback to localStorage data
        const localUser = localStorage.getItem('user')
        if (localUser) {
          try {
            setUserData(JSON.parse(localUser))
          } catch (e) {
            setError('Unable to load user data')
          }
        } else {
          setError('No user data found')
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      // Fallback to localStorage
      const localUser = localStorage.getItem('user')
      if (localUser) {
        try {
          setUserData(JSON.parse(localUser))
        } catch (e) {
          setError('Unable to load user data')
        }
      } else {
        setError('Failed to load user data')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = () => {
    localStorage.clear()
    sessionStorage.clear()
    navigate('/signout')
  }

  if (!isOpen) return null

  const displayName = localStorage.getItem('userDisplayName') || userData?.name || userData?.email?.split('@')[0] || 'User'
  const email = userData?.email || 'No email available'
  const userId = userData?.id || 'N/A'

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed top-16 right-4 bg-[#1f1f1f] rounded-lg shadow-2xl z-50 w-80 max-w-[90vw] border border-gray-700">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Profile</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white text-2xl leading-none"
            >
              ×
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-400">{error}</p>
            </div>
          ) : (
            <>
              {/* Profile Icon */}
              <div className="flex justify-center mb-6">
                <div className="bg-purple-500 text-black w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>

              {/* User Info */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Display Name</label>
                  <p className="text-white font-semibold text-lg">{displayName}</p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Email</label>
                  <p className="text-white">{email}</p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-400 block mb-1">User ID</label>
                  <p className="text-white text-sm">{userId}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-4 border-t border-gray-700">
                <button
                  onClick={handleSignOut}
                  className="w-full bg-white hover:bg-gray-200 text-black font-semibold px-4 py-2 rounded-full transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default ProfileModal

