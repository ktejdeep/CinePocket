import React, { useEffect } from 'react'

const Card = ({ image,Name,rating,desc }) => {


  return (
    <>
        <div className="h-96 w-1/5 p-3 pb-4 bg-gray-600 rounded-lg shadow-lg box-border text-white font-semibold flex flex-col gap-0.5 overflow-hidden">
            <img src={image} alt="movie" className='h-3/4 w-full object-cover object-top bg-gray-400'/>
            <p className=' font-bold' >{Name.toUpperCase()}</p>
            <p>{rating}</p>
            <p className=' text-sm overflow-hidden'>{desc}</p>
        </div>
    </>
  )
}

export default Card