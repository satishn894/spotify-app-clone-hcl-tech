import { createContext, useEffect, useRef, useState } from 'react'
import { songsData } from '../assets/assets'

export const PlayerContext = createContext()

const API_BASE = 'http://localhost:8000'

const PlayerContextProvider = (props) =>{

    const audioRef = useRef();
    const seekBg= useRef();
    const seekBar= useRef();

    const [songs, setSongs] = useState(songsData); // Start with static data as fallback
    const [track,setTrack] = useState(songsData.length > 0 ? songsData[0] : null);
    const [playlists, setPlaylists] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [playStatus,setPlayStatus] = useState(false);
    const [time,setTime] = useState({
        currentTime:{
            second:0,
            minute:0
        },
        totalTime:{
            second:0,
            minute:0
        }
    })

    const play = () =>{
        audioRef.current.play();
        setPlayStatus(true);
    
    }

    const pause =() =>{
        audioRef.current.pause();
        setPlayStatus(false);
    }

    const fetchSongs = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/songs/`, {
                method: 'GET',
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success && data.songs) {
                // Map API songs to match frontend format
                const mappedSongs = data.songs.map((song, index) => ({
                    id: song.id,
                    name: song.name || song.title,
                    image: song.image || song.image_url || songsData[index % songsData.length]?.image,
                    file: song.file || song.file_url || songsData[index % songsData.length]?.file,
                    desc: song.desc || song.description || '',
                    duration: song.duration || '0:00'
                }));
                setSongs(mappedSongs);
                if (mappedSongs.length > 0) {
                    // Only set track if we don't have one or if current track is not in the new list
                    if (!track || !mappedSongs.find(s => s.id === track.id)) {
                        setTrack(mappedSongs[0]);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching songs:', error);
            // Keep using static data as fallback
        }
    };

    const addSong = async (songData) => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/songs/create/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(songData)
            });
            const data = await response.json();
            if (data.success) {
                // Refresh songs list
                await fetchSongs();
                return { success: true, song: data.song };
            } else {
                return { success: false, error: data.error || 'Failed to add song' };
            }
        } catch (error) {
            console.error('Error adding song:', error);
            return { success: false, error: 'An error occurred while adding the song' };
        }
    };

    const playWithId = async (id) => {
        // Try to find by ID first, then fallback to array index
        const song = songs.find(s => s.id === id) || songs[id];
        if (song && audioRef.current) {
            await setTrack(song);
            if (song.file) {
                audioRef.current.src = song.file;
            }
            await audioRef.current.play();
            setPlayStatus(true);
        }
    }

    const previous = async () => {
        const currentIndex = songs.findIndex(s => s.id === track?.id);
        if (currentIndex > 0) {
            await setTrack(songs[currentIndex - 1]);
            await audioRef.current.play();
            setPlayStatus(true);
        }
    }

    const next = async () => {
        const currentIndex = songs.findIndex(s => s.id === track?.id);
        if (currentIndex < songs.length - 1) {
            await setTrack(songs[currentIndex + 1]);
            await audioRef.current.play();
            setPlayStatus(true);
        }
    }

    const seekSong = async (e) => {
        audioRef.current.currentTime= ((e.nativeEvent.offsetX / seekBg.current.offsetWidth) * audioRef.current.duration)
        

    }

    const checkAuth = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/me/`, {
                method: 'GET',
                credentials: 'include',
            });
            const data = await response.json();
            return data.authenticated === true;
        } catch (error) {
            console.error('Error checking auth:', error);
            return false;
        }
    };

    const fetchPlaylists = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/playlists/`, {
                method: 'GET',
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success && data.playlists) {
                setPlaylists(data.playlists);
            } else if (response.status === 401) {
                console.warn('Not authenticated, cannot fetch playlists');
            }
        } catch (error) {
            console.error('Error fetching playlists:', error);
        }
    };

    const createPlaylist = async (name) => {
        const trimmedName = name?.trim();
        const finalName = trimmedName || `My Playlist ${playlists.length + 1}`;
        
        // Check if user is logged in locally
        const user = localStorage.getItem('user');
        if (!user) {
            throw new Error('Please log in to create a playlist');
        }
        
        // Verify authentication with backend
        const isAuthenticated = await checkAuth();
        if (!isAuthenticated) {
            throw new Error('Session expired. Please log in again.');
        }
        
        try {
            const response = await fetch(`${API_BASE}/api/accounts/playlists/create/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ name: finalName })
            });
            
            const data = await response.json().catch(() => ({}));
            
            if (!response.ok) {
                let errorMsg = data.error || data.detail || `HTTP error! status: ${response.status}`;
                
                // Provide more helpful error messages
                if (response.status === 401) {
                    errorMsg = 'Session expired. Please log out and log in again.';
                } else if (response.status === 400) {
                    errorMsg = data.error || 'Invalid request. Please check your input.';
                }
                
                console.error('Error creating playlist:', errorMsg, data);
                throw new Error(errorMsg);
            }
            
            if (data.success) {
                await fetchPlaylists(); // Refresh playlists
                return data.playlist.id;
            } else {
                const errorMsg = data.error || 'Failed to create playlist';
                console.error('Error creating playlist:', errorMsg);
                throw new Error(errorMsg);
            }
        } catch (error) {
            console.error('Error creating playlist:', error);
            // If it's already an Error object with a message, re-throw it
            if (error instanceof Error) {
                throw error;
            }
            // Otherwise, wrap it
            throw new Error(error.message || 'Failed to create playlist. Please try again.');
        }
    };

    const addSongToPlaylist = async (playlistId, songId) => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/playlists/${playlistId}/add-song/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ song_id: songId })
            });
            const data = await response.json();
            if (data.success) {
                await fetchPlaylists(); // Refresh playlists
            } else {
                console.error('Error adding song to playlist:', data.error);
            }
        } catch (error) {
            console.error('Error adding song to playlist:', error);
        }
    };

    const removeSongFromPlaylist = async (playlistId, songId) => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/playlists/${playlistId}/remove-song/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ song_id: songId })
            });
            const data = await response.json();
            if (data.success) {
                await fetchPlaylists(); // Refresh playlists
            } else {
                console.error('Error removing song from playlist:', data.error);
            }
        } catch (error) {
            console.error('Error removing song from playlist:', error);
        }
    };

    const deletePlaylist = async (playlistId) => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/playlists/${playlistId}/delete/`, {
                method: 'DELETE',
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success) {
                await fetchPlaylists(); // Refresh playlists
            } else {
                console.error('Error deleting playlist:', data.error);
            }
        } catch (error) {
            console.error('Error deleting playlist:', error);
        }
    };

    const deleteSong = async (songId) => {
        try {
            const response = await fetch(`${API_BASE}/api/accounts/songs/${songId}/delete/`, {
                method: 'DELETE',
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success) {
                // Refresh songs list
                await fetchSongs();
                return { success: true };
            } else {
                return { success: false, error: data.error || 'Failed to delete song' };
            }
        } catch (error) {
            console.error('Error deleting song:', error);
            return { success: false, error: 'An error occurred while deleting the song' };
        }
    };

    useEffect(() => {
        // Fetch songs and playlists from API on mount
        fetchSongs();
        fetchPlaylists();
    }, []);

    useEffect(()=>{
        setTimeout(()=>{
            if (audioRef.current) {
                audioRef.current.ontimeupdate =  () =>{
                    if (seekBar.current && seekBg.current && audioRef.current.duration) {
                        seekBar.current.style.width = (Math.floor(audioRef.current.currentTime/audioRef.current.duration*100)) +"%";
                        setTime({
                            currentTime:{
                                second: Math.floor(audioRef.current.currentTime%60),
                                minute: Math.floor(audioRef.current.currentTime/60)
                            },
                            totalTime:{
                                second: Math.floor(audioRef.current.duration%60),
                                minute: Math.floor(audioRef.current.duration/60)
                            }
                        })
                    }
                }
            }
        },1000);

    },[audioRef])
    
    const contextValue = {

        
        audioRef,
        seekBar,
        seekBg,
        track,
        setTrack,
        playStatus,
        setPlayStatus,
        time,
        setTime,
        play,
        pause,
        playWithId,
        previous,
        next,
        seekSong,
        playlists,
        createPlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        deletePlaylist,
        searchTerm,
        setSearchTerm,
        songs,
        setSongs,
        fetchSongs,
        addSong,
        deleteSong,
        fetchPlaylists

    }

    return (
        <PlayerContext.Provider value={contextValue}>
            {props.children}
        </PlayerContext.Provider>
    )
}

export default PlayerContextProvider;

