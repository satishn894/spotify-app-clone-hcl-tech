import React, { useContext, useMemo, useState } from 'react'
import Navbar from './Navbar'
import { albumsData } from '../assets/assets'
import AlbumItem from './AlbumItem'
import SongItem from './SongItem'
import { PlayerContext } from '../context/PlayerContext'


const DisplayHome = () => {
    const { searchTerm, songs, addSong, fetchSongs } = useContext(PlayerContext)
    const [showAddSongModal, setShowAddSongModal] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        album: '',
        artist: '',
        description: '',
        duration: '0:00',
        image_url: '',
        file_url: ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitMessage, setSubmitMessage] = useState('')

    const filteredAlbums = useMemo(() => {
        if (!searchTerm.trim()) return albumsData
        return albumsData.filter((al) =>
            al.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [searchTerm])

    const filteredSongs = useMemo(() => {
        if (!searchTerm.trim()) return songs
        return songs.filter((song) =>
            song.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [searchTerm, songs])

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        setSubmitMessage('')

        if (!formData.title.trim()) {
            setSubmitMessage('Title is required')
            setIsSubmitting(false)
            return
        }

        const result = await addSong(formData)
        
        if (result.success) {
            setSubmitMessage('Song added successfully!')
            setFormData({
                title: '',
                album: '',
                artist: '',
                description: '',
                duration: '0:00',
                image_url: '',
                file_url: ''
            })
            setTimeout(() => {
                setShowAddSongModal(false)
                setSubmitMessage('')
            }, 1500)
        } else {
            setSubmitMessage(result.error || 'Failed to add song')
        }
        
        setIsSubmitting(false)
    }

    const hasSearch = Boolean(searchTerm.trim())

    return(
        <>
        <Navbar />
        {hasSearch ? (
            <div className='m-4'>
                <h1 className='my-5 font-bold text-2xl'>Search results</h1>
                {filteredAlbums.length > 0 && (
                    <>
                        <h2 className='font-semibold mb-3'>Albums</h2>
                        <div className='flex overflow-auto mb-6'>
                            {filteredAlbums.map((item,index)=>(<AlbumItem key ={index} name={item.name} desc={item.desc} id={item.id} image={item.image}/>))}
                        </div>
                    </>
                )}
                <h2 className='font-semibold mb-3'>Songs</h2>
                <div className='flex overflow-auto'>
                    {filteredSongs.length > 0 ? filteredSongs.map((item,index)=>(<SongItem key = {index} name={item.name} desc={item.desc} id={item.id} image={item.image}/>)) : <p className='text-[#a7a7a7]'>No songs found</p>}
                </div>
            </div>
        ) : (
            <>
                <div className='mb-4'>
                    <h1 className='my-5 font-bold text-2xl'>Featured Charts</h1>
                    <div className='flex overflow-auto'>
                        {albumsData.map((item,index)=>(<AlbumItem key ={index} name={item.name} desc={item.desc} id={item.id} image={item.image}/>))}
                    </div>
                </div>
                <div className='m-4'>
                    <div className='flex justify-between items-center my-5'>
                        <h1 className='font-bold text-2xl'>Today's biggest hits</h1>
                        <button
                            onClick={() => setShowAddSongModal(true)}
                            className='bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded-full transition-colors'
                        >
                            + Add Song
                        </button>
                    </div>
                    <div className='flex overflow-auto'>
                        {songs.length > 0 ? songs.map((item,index)=>(<SongItem key = {index} name={item.name} desc={item.desc} id={item.id} image={item.image}/>)) : <p className='text-[#a7a7a7]'>No songs available</p>}
                    </div>
                </div>
            </>
        )}

        {/* Add Song Modal */}
        {showAddSongModal && (
            <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
                <div className='bg-[#1f1f1f] rounded-lg p-6 w-full max-w-md mx-4'>
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-2xl font-bold text-white'>Add New Song</h2>
                        <button
                            onClick={() => {
                                setShowAddSongModal(false)
                                setSubmitMessage('')
                                setFormData({
                                    title: '',
                                    album: '',
                                    artist: '',
                                    description: '',
                                    duration: '0:00',
                                    image_url: '',
                                    file_url: ''
                                })
                            }}
                            className='text-gray-400 hover:text-white text-2xl'
                        >
                            ×
                        </button>
                    </div>
                    
                    <form onSubmit={handleSubmit} className='space-y-4'>
                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Title <span className='text-red-500'>*</span>
                            </label>
                            <input
                                type='text'
                                name='title'
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='Enter song title'
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Album
                            </label>
                            <input
                                type='text'
                                name='album'
                                value={formData.album}
                                onChange={handleInputChange}
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='Enter album name'
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Artist
                            </label>
                            <input
                                type='text'
                                name='artist'
                                value={formData.artist}
                                onChange={handleInputChange}
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='Enter artist name'
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Description
                            </label>
                            <textarea
                                name='description'
                                value={formData.description}
                                onChange={handleInputChange}
                                rows={3}
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='Enter song description'
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Duration
                            </label>
                            <input
                                type='text'
                                name='duration'
                                value={formData.duration}
                                onChange={handleInputChange}
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='e.g., 3:30'
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Image URL
                            </label>
                            <input
                                type='url'
                                name='image_url'
                                value={formData.image_url}
                                onChange={handleInputChange}
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='Enter image URL'
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-300 mb-1'>
                                Audio File URL
                            </label>
                            <input
                                type='url'
                                name='file_url'
                                value={formData.file_url}
                                onChange={handleInputChange}
                                className='w-full bg-[#2a2a2a] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500'
                                placeholder='Enter audio file URL'
                            />
                        </div>

                        {submitMessage && (
                            <div className={`p-3 rounded ${submitMessage.includes('successfully') ? 'bg-green-500' : 'bg-red-500'} text-white text-sm`}>
                                {submitMessage}
                            </div>
                        )}

                        <div className='flex gap-3 pt-2'>
                            <button
                                type='button'
                                onClick={() => {
                                    setShowAddSongModal(false)
                                    setSubmitMessage('')
                                    setFormData({
                                        title: '',
                                        album: '',
                                        artist: '',
                                        description: '',
                                        duration: '0:00',
                                        image_url: '',
                                        file_url: ''
                                    })
                                }}
                                className='flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold px-4 py-2 rounded transition-colors'
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type='submit'
                                className='flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Adding...' : 'Add Song'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
        </>
    )
}

export default DisplayHome