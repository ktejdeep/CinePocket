import React from 'react'
import { useEffect, useState } from 'react';
import Card from '../../Components/Card/Card'

const Trending = () => {
  
  const api_key = import.meta.env.VITE_TMDB_API_KEY;
  const base_url = 'https://api.themoviedb.org/3';
  const [movies, setMovies] = useState([])

  useEffect(() => {
    async function fetchData() {
      const res = await fetch(`${base_url}/trending/movie/week?api_key=${api_key}`)
      const data = await res.json();
      setMovies(data.results);
    }

    fetchData();
  }, []);

  if (!movies) {
    return <p>Loading....</p>
  }

  return (
    <>
        <div className="movie-grid h-screen w-screen bg-gray-950 overflow-hidden flex flex-col items-center justify-center">
            <section className='w-11/12 h-4/5 bg-gray-800 rounded-2xl flex flex-wrap backdrop-blur-2xl p-5 gap-4 overflow-auto items-center justify-evenly'>
                {movies.map((movies) =>(
                      <Card image={`https://image.tmdb.org/t/p/w500/${movies.poster_path}`} 
                      key={movies.id}
                      Name={movies.title} 
                      rating={movies.vote_average} 
                      // cast="Nani,Shraddha Srinath" 
                      />
                        )
                    )
                }
            </section>
            
        </div>
    </>
  )
}

export default Trending