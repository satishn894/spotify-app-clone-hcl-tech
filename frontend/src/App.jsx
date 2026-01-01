import React, { useContext } from 'react'
import Sidebar from './components/Sidebar'
import Player from './components/player'
import Display from './components/Display'
import AuthForm from './components/AuthForm'
import SignoutRedirect from './components/SignoutRedirect'
import { PlayerContext } from './context/PlayerContext'
import { Route, Routes, Navigate } from 'react-router-dom'
import { Link } from 'react-router-dom'

<Link to="/signout">Sign out</Link>


const RequireAuth = ({ children }) => {
  const isAuthed = !!localStorage.getItem('userDisplayName')
  if (!isAuthed) {
    return <Navigate to='/login' replace />
  }
  return children
}

const App = () => {

  const { audioRef,track } = useContext (PlayerContext);


  return (
    <div className='h-screen bg-black'>
      <Routes>
        <Route path='/' element={<Navigate to='/login' replace />} />
        <Route path='/login' element={<AuthForm />} />
        <Route path='/register' element={<AuthForm />} />
        <Route path='/signup' element={<AuthForm />} />
        <Route path='/signout' element={<SignoutRedirect />} />
        <Route
          path='/home'
          element={
            <RequireAuth>
              <>
                <div className='h-[90%] flex'>
                  <Sidebar />
                  <Display />
                </div>
                <Player />
                <audio ref={audioRef} src={track.file} preload='auto'></audio>
              </>
            </RequireAuth>
          }
        />
        <Route
          path='/album/:id'
          element={
            <RequireAuth>
              <>
                <div className='h-[90%] flex'>
                  <Sidebar />
                  <Display />
                </div>
                <Player />
                <audio ref={audioRef} src={track.file} preload='auto'></audio>
              </>
            </RequireAuth>
          }
        />
        <Route
          path='/playlist/:id'
          element={
            <RequireAuth>
              <>
                <div className='h-[90%] flex'>
                  <Sidebar />
                  <Display />
                </div>
                <Player />
                <audio ref={audioRef} src={track.file} preload='auto'></audio>
              </>
            </RequireAuth>
          }
        />
      </Routes>
    </div>
  )
}

export default App  