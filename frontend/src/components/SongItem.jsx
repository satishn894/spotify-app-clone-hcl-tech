import React,{useContext, useEffect, useState} from 'react'
import { PlayerContext } from '../context/PlayerContext'


const SongItem = ({name,image,desc,id}) => {

    const {playWithId, playlists, addSongToPlaylist, deleteSong, fetchSongs} = useContext(PlayerContext)
    const [selectedPlaylist, setSelectedPlaylist] = useState(playlists[0]?.id || '')
    const [imageError, setImageError] = useState(false)

    useEffect(() => {
        if (playlists.length > 0 && !selectedPlaylist) {
            setSelectedPlaylist(playlists[0].id)
        }
    }, [playlists, selectedPlaylist])

    const handleAdd = (e) => {
        e.stopPropagation();
        if (!selectedPlaylist && playlists.length > 0) {
            setSelectedPlaylist(playlists[0].id);
            addSongToPlaylist(playlists[0].id, id);
            return;
        }
        if (selectedPlaylist) {
            addSongToPlaylist(selectedPlaylist, id);
        } else {
            alert('Create a playlist first from the sidebar.');
        }
    }

    const handleImageError = () => {
        setImageError(true)
    }

    const handleDelete = async (e) => {
        e.stopPropagation();
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            const result = await deleteSong(id);
            if (result.success) {
                await fetchSongs();
            } else {
                alert(result.error || 'Failed to delete song');
            }
        }
    }

    return (
        <div onClick={() => playWithId(id)} className='min-w-[180px] w-[180px] p-2 px-3 rounded cursor-pointer hover:bg-[#ffffff26]'>
            <div className='w-full aspect-square rounded overflow-hidden bg-[#2a2a2a] flex items-center justify-center'>
                {image && !imageError ? (
                    <img 
                        className='w-full h-full object-cover rounded' 
                        src={image} 
                        alt={name}
                        onError={handleImageError}
                    />
                ) : (
                    <div className='w-full h-full flex items-center justify-center text-gray-500 text-xs'>
                        No Image
                    </div>
                )}
            </div>
            <p className='font-bold mt-2 mb-1 truncate'>{name}</p>
            <p className='text-slate-200 text-sm truncate'>{desc}</p>
            <div className='mt-2 flex items-center gap-2' onClick={(e)=>e.stopPropagation()}>
                <select
                  value={selectedPlaylist}
                  onChange={(e)=>setSelectedPlaylist(e.target.value)}
                  className='bg-[#1f1f1f] text-xs p-1 rounded w-full'
                >
                    <option value=''>Select playlist</option>
                    {playlists.map((pl)=>(
                        <option key={pl.id} value={pl.id}>{pl.name}</option>
                    ))}
                </select>
                <button
                  onClick={handleAdd}
                  className='bg-white text-black text-xs px-2 py-1 rounded-full whitespace-nowrap'
                >
                  Add
                </button>
                <button
                  onClick={handleDelete}
                  className='bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap'
                >
                  Delete
                </button>
            </div>


        </div>
    )
}

export default SongItem