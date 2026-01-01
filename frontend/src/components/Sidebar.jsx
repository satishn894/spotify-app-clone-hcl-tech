import React, { useContext } from 'react'
import {assets} from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { PlayerContext } from '../context/PlayerContext'

const Sidebar = () => {

    const navigate = useNavigate();
    const { playlists, createPlaylist, deletePlaylist, searchTerm, setSearchTerm } = useContext(PlayerContext);

    const handleCreate = async () => {
        const name = window.prompt('Name your playlist');
        if (name) {
            try {
                const id = await createPlaylist(name);
                if (id) {
                    navigate(`/playlist/${id}`);
                }
            } catch (error) {
                alert(`Failed to create playlist: ${error.message || 'Please make sure you are logged in and try again.'}`);
            }
        }
    };

    return(
        <div className='w-[25%] h-full p-2 flex-col gap-2 text-white flex'>
            <div className='bg-[#121212] h-[15%] rounded flex flex-col justify-around'>
                <div  onClick={()=>navigate('/home')} className='flex items-center gap-3 pl-8 cursor-pointer'>
                    <img className='w-6' src={assets.home_icon} alt="" />
                    <p className='font-bold'>Home</p>
                </div>
                <div className='flex items-center gap-3 px-4 cursor-pointer'>
                    <img className='w-5' src={assets.search_icon} alt="" />
                    <input
                      value={searchTerm}
                      onChange={(e)=>setSearchTerm(e.target.value)}
                      placeholder='Search songs or albums'
                      className='bg-transparent outline-none w-full text-white placeholder:text-gray-400'
                    />
                </div>
            </div>
            <div className = 'bg-[#121212] h-[85%] rounded' >
                <div className= 'p-4 flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                        <img className='w-8' src={assets.stack_icon} alt="" />
                        <p className='font-semibold'>Your Library</p>
                    </div>
                    <div className ='flex items-center gap-3'>
                        <img className ='w-5' src ={assets.arrow_icon} alt ="" />
                        <img className ='w-5' src ={assets.plus_icon} alt ="" />
                        
                    </div>
                </div>
                <div className='p-4 bg-[#242424] m-2 rounded font-semobold flex flex-col items-start justify-center gap-1 pl-4'>
                    <h1>Create Your first playlist</h1>
                    <p className='font-light'>It's easy, we'll help you</p>
                    <button
                      onClick={handleCreate}
                      className='px-4 py-1.5 bg-white text-[15px] text-black rounded-full mt-4'
                    >
                      Create Playlist
                    </button>

                </div>
                {playlists.length > 0 && (
                  <div className='p-2 m-2 bg-[#181818] rounded max-h-[40%] overflow-y-auto'>
                    <p className='text-sm text-[#a7a7a7] mb-2'>Your playlists</p>
                    <ul className='flex flex-col gap-2 text-sm'>
                      {playlists.map((pl) => (
                        <li
                          key={pl.id}
                          className='flex items-center justify-between gap-2 text-[#c2c2c2] hover:text-white'
                        >
                          <span
                            onClick={() => navigate(`/playlist/${pl.id}`)}
                            className='cursor-pointer flex-1'
                          >
                            {pl.name}
                          </span>
                          <button
                            onClick={() => deletePlaylist(pl.id)}
                            className='text-xs bg-[#2a2a2a] px-2 py-1 rounded'
                          >
                            Delete
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                    <div className='p-4 bg-[#242424] m-2 rounded font-semobold gap-3 pl-4 hidden md:flex flex-col'>
                    <a
                      href='/signout-page/index.html'
                      className='px-4 py-1.5 bg-white text-[15px] text-black rounded-full text-center no-underline'
                    >
                      Sign out
                    </a>
                </div>

                </div>
            </div>

    )
}
export default Sidebar