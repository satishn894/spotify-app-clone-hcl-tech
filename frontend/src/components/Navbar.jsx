import React, { useState, useEffect } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import ProfileModal from './ProfileModal'


const Navbar = () => {

    const navigate = useNavigate()
    const [userInitial, setUserInitial] = useState('D')
    const [showProfileModal, setShowProfileModal] = useState(false)
    
    // Get display name from localStorage and extract first letter
    const updateUserInitial = () => {
      const displayName = localStorage.getItem('userDisplayName')
      if (displayName && displayName.length > 0) {
        setUserInitial(displayName.charAt(0).toUpperCase())
      } else {
        setUserInitial('D') // Default fallback
      }
    }
    
    // Update initial when component mounts and listen for storage changes
    useEffect(() => {
      updateUserInitial()
      
      // Listen for storage changes (works for cross-tab and custom events)
      const handleStorageChange = () => {
        updateUserInitial()
      }
      
      window.addEventListener('storage', handleStorageChange)
      
      return () => {
        window.removeEventListener('storage', handleStorageChange)
      }
    }, [])

    return (
        <>
        <div className ='w-full flex justify-between items-center font-semibold'>
            <div className='flex items-center gap-2'>
                <img onClick={()=>navigate(-1)} className=' w-8 bg-black p-2 rounded-2xl cursor-pointer'src={assets.arrow_left} alt=""/>
                <img onClick={()=>navigate(1)} className=' w-8 bg-black p-2 rounded-2xl cursor-pointer'src={assets.arrow_right} alt=""/>

            </div>
            <div className='flex items-center gap-4'>
                <p 
                    onClick={() => setShowProfileModal(true)}
                    className='bg-purple-500 text-black w-7 h-7 rounded-full flex items-center justify-center font-semibold cursor-pointer hover:bg-purple-600 transition-colors'
                >
                    {userInitial}
                </p>
            </div>
        </div>
        <div className='flex items-center gap-2 mt-4'>
            <p className='bg-white text-black px-4 py-1 rounded-2xl cursor-pointer'>All</p>
        </div>
        
        {/* Profile Modal */}
        <ProfileModal 
            isOpen={showProfileModal} 
            onClose={() => setShowProfileModal(false)} 
        />
            
        </>
    )
}

export default Navbar