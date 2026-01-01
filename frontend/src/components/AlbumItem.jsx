import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const AlbumItem = ({image,name,desc,id}) => {
    const navigate = useNavigate()
    const [imageError, setImageError] = useState(false)

    const handleImageError = () => {
        setImageError(true)
    }

    return (
        <div onClick={()=>navigate(`/album/${id}`)} className='min-w-[180px] w-[180px] p-2 px-3 rounded cursor-pointer hover:bg-[#ffffff26]'>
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
            
        </div>
    )
}

export default AlbumItem