import React, { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import DisplayHome from './DisplayHome'
import DisplayAlbum from './DisplayAlbum'
import { albumsData } from '../assets/assets'
import { useEffect } from 'react'
import DisplayPlaylist from './DisplayPlaylist'

const Display = () => {

    const displayRef = useRef();
    const location= useLocation();
    const isAlbum = location.pathname.includes("album");
    const isPlaylist = location.pathname.includes("playlist");
    const albumId= isAlbum ? location.pathname.slice(-1) : "";
    const bgColor = albumsData[Number(albumId)]?.bgColor || "#121212";
    

    useEffect(() => {
        if (isAlbum && displayRef.current) {
            displayRef.current.style.background = `linear-gradient(${bgColor}, #121212)`;
        }
        else if(displayRef.current){
            displayRef.current.style.background = `#121212`;

        }


    }, [isAlbum, bgColor])


    return (
        <div ref={displayRef}className='w-[100%] m-2 px-2 pt-2 rounded bg-[#121212] text-white overflow-auto lg:w-[84%] lg:ml-0'>
            {isPlaylist ? <DisplayPlaylist /> : isAlbum ? <DisplayAlbum /> : <DisplayHome />}
        </div>
    )
}

export default Display